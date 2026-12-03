---
categories: ["Providers", "Operations"]
tags:
  [
    "Gateway API",
    "Envoy Gateway",
    "NGINX Gateway Fabric",
    "Migration",
    "Networking",
    "Kubernetes",
  ]
weight: 4
title: "Envoy Gateway migration"
linkTitle: "Envoy Gateway migration"
description: "Upgrade to provider v0.17 and move tenant traffic from NGINX Gateway Fabric to Envoy Gateway"
---

**Upgrade the provider to v0.17 and move tenant traffic from NGINX Gateway Fabric (NGF) to Envoy Gateway.**

Provider v0.17 routes tenant traffic through Envoy Gateway or NGF and detects which one from the Gateway. NGF stays supported for one release, so you can upgrade first and move to Envoy when it suits you, and move back if needed. Provider v0.17 removes ingress-nginx support.

**Time:** About 30 minutes of preparation with no traffic impact, then a short window of about 10–20 seconds in which tenant traffic and the provider ports are down.

---

## Before you begin

- The provider runs on Gateway API with NGF and the [akash-gateway](https://github.com/akash-network/helm-charts/tree/main/charts/akash-gateway) chart. If it still uses ingress-nginx, complete the [Gateway API migration](/docs/providers/operations/gateway-api-migration) first: the v0.17 charts refuse to install in Ingress mode (`gatewayApi.enabled: false`).
- `kubectl` and Helm 4 on the control plane node.
- Your `provider.yaml` and price script in `/root/provider`, as in [Provider installation](/docs/providers/setup-and-installation/kubespray/provider-installation).

No firewall change: Envoy serves the same host ports as NGF (80, 443, 8443, 8444).

---

## STEP 1: Upgrade the charts to v0.17

The charts default to `gatewayApi.gatewayProvider: auto`: the provider and hostname operator read the Gateway's class when they start. After this step they still run on NGF, as before.

### Update Helm Repo

```bash
helm repo update akash
helm search repo akash --devel | grep -E "provider|operator|akash-gateway"
```

**Expected output:**

```
akash/akash-gateway               1.3.0
akash/akash-hostname-operator     20.0.0-rc0    0.17.0-rc0
akash/akash-inventory-operator    20.0.0-rc0    0.17.0-rc0
akash/akash-ip-operator           20.0.0-rc0    0.17.0-rc0
akash/provider                    20.0.0-rc0    0.17.0-rc0
```

### Backup Current Chart Values

```bash
cd /root/provider
for i in $(helm list -n akash-services -q | grep -vw akash-node); do helm -n akash-services get values $i > ${i}.pre-v0.17.0.values; done
helm -n akash-gateway get values akash-gateway > akash-gateway.pre-v0.17.0.values
```

### Upgrade

```bash
helm -n akash-gateway upgrade akash-gateway akash/akash-gateway --version 1.3.0 --reuse-values

helm -n akash-services upgrade akash-hostname-operator akash/akash-hostname-operator \
  --version 20.0.0-rc0 --reuse-values
helm -n akash-services upgrade inventory-operator akash/akash-inventory-operator \
  --version 20.0.0-rc0 --reuse-values
```

**With IP leasing (MetalLB):**

```bash
helm -n akash-services upgrade akash-ip-operator akash/akash-ip-operator \
  --version 20.0.0-rc0 --reuse-values
```

```bash
helm upgrade akash-provider akash/provider \
  -n akash-services \
  --version 20.0.0-rc0 \
  -f provider.yaml \
  --set bidpricescript="$(cat price_script.sh | openssl base64 -A)"
```

### Verify

```bash
kubectl -n akash-services get pods -o custom-columns='NAME:.metadata.name,IMAGE:.spec.containers[*].image'
kubectl -n akash-services logs deploy/operator-hostname | grep gateway_implementation
```

The images reference `0.17.0-rc0`, and the hostname operator log shows `"gateway_implementation":"nginx"`.

---

## STEP 2: Install the Envoy Gateway CRDs

Install the Envoy Gateway CRDs and the Gateway API CRDs it is built against (v1.6.1, experimental channel, which includes `TCPRoute`). Apply them server-side: some CRDs are too large for client-side apply.

```bash
helm template eg-crds oci://docker.io/envoyproxy/gateway-crds-helm --version v1.9.3 \
  --set crds.gatewayAPI.enabled=true \
  --set crds.gatewayAPI.channel=experimental \
  --set crds.envoyGateway.enabled=true \
  | kubectl apply --server-side -f -
```

This upgrades the Gateway API CRDs NGF uses. Check that NGF still programs the Gateway:

```bash
kubectl -n akash-gateway get gateway akash-gateway
```

`PROGRAMMED` must still be `True`.

---

## STEP 3: Install the Envoy Gateway controller

Install the controller in **GatewayNamespace** mode, so Envoy runs in the Gateway's namespace (`akash-gateway`). Tenant network policies only allow traffic from that namespace.

```bash
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.9.3 \
  -n envoy-gateway-system --create-namespace --skip-crds \
  --set config.envoyGateway.provider.kubernetes.deploy.type=GatewayNamespace
```

```bash
kubectl -n envoy-gateway-system get pods
```

The `envoy-gateway` pod is `Running`.

---

## STEP 4: Create the Envoy GatewayClass

`envoy.enabled` creates the `envoy` GatewayClass, the EnvoyProxy that runs Envoy as a DaemonSet on the node's host ports, and the policies that keep requests to tenants the same as on NGF. The Gateway stays on NGF, so no Envoy proxy starts yet.

```bash
helm -n akash-gateway upgrade akash-gateway akash/akash-gateway --version 1.3.0 \
  --reuse-values --set envoy.enabled=true
kubectl get gatewayclass envoy
```

`ACCEPTED` is `True`.

To size the Envoy proxy like NGF's NGINX (1 CPU, 1Gi in the [Gateway API migration](/docs/providers/operations/gateway-api-migration)), also set `envoy.proxy.resources`.

---

## STEP 5: Prepare the cutover

**Pre-pull the Envoy image** on every node that serves tenant traffic, to shorten the window:

```bash
crictl pull docker.io/envoyproxy/envoy:distroless-v1.39.6
```

**Back up the tenant routes:**

```bash
kubectl get httproutes,snippetsfilters -A -l akash.network=true -o yaml > /root/provider/routes.pre-envoy.yaml
```

**Review the planned route changes:**

```bash
kubectl -n akash-services exec akash-provider-0 -c provider -- \
  provider-services migrate gateway --to envoy --dry-run
```

---

## STEP 6: Cut over

Run these steps one after the other. Tenant traffic is down from step 3 to step 4.

**1. Stop the hostname operator:**

```bash
kubectl -n akash-services scale deployment operator-hostname --replicas=0
```

**2. Re-render every tenant route for Envoy.** NGF keeps serving, with gateway-wide defaults only. Continue only if the command exits without an error: otherwise, scale the hostname operator back to 1 and stop here.

```bash
kubectl -n akash-services exec akash-provider-0 -c provider -- \
  provider-services migrate gateway --to envoy
```

**3. Switch the Gateway to Envoy. The outage starts:** NGF stops serving the Gateway and removes its NGINX pods, which frees the host ports for Envoy.

```bash
helm -n akash-gateway upgrade akash-gateway akash/akash-gateway --version 1.3.0 \
  --reuse-values --set gateway.gatewayClassName=envoy
```

**4. Wait for Envoy. The outage ends** when the Gateway is programmed:

```bash
kubectl -n akash-gateway wait gateway/akash-gateway --for=condition=Programmed --timeout=5m
kubectl -n akash-gateway get daemonset,pods -o wide
```

The `akash-gateway` DaemonSet has a Ready pod on every node. If NGF's NGINX DaemonSet is still listed, delete the DaemonSet itself: deleting its pods only gets them recreated, and they hold the host ports.

**5. Start the hostname operator:**

```bash
kubectl -n akash-services scale deployment operator-hostname --replicas=1
kubectl -n akash-services logs deploy/operator-hostname | grep gateway_implementation
```

The log shows `"gateway_implementation":"envoy"`: the operator detects the implementation when it starts. It then checks every route. The provider needs no restart.

---

## STEP 7: Verify

**Routes:** every tenant route is accepted by Envoy Gateway.

```bash
kubectl get httproutes -A -l akash.network=true \
  -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"\t"}{range .status.parents[?(@.controllerName=="gateway.envoyproxy.io/gatewayclass-controller")].conditions[?(@.type=="Accepted")]}{.status}{end}{"\n"}{end}'
```

Every line ends in `True`.

**Policies:** tenant `http_options` become BackendTrafficPolicies, which must be accepted.

```bash
kubectl get backendtrafficpolicies -A \
  -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"\t"}{.status.ancestors[0].conditions[?(@.type=="Accepted")].status}{"\n"}{end}'
```

**Traffic:** a few tenant hostnames answer on 80 and 443, including one custom domain. The provider answers on 8443:

```bash
curl -sk https://provider.<your-domain>:8443/status | jq .
```

Watch tenant error rates for an hour after the cutover.

---

## Rolling back

Keep NGF installed until you no longer need to roll back. To move back to NGF, the order is reversed: the Gateway switches first.

```bash
kubectl -n akash-services scale deployment operator-hostname --replicas=0
helm -n akash-gateway upgrade akash-gateway akash/akash-gateway --version 1.3.0 \
  --reuse-values --set gateway.gatewayClassName=nginx
kubectl -n akash-gateway wait gateway/akash-gateway --for=condition=Programmed --timeout=5m
kubectl -n akash-services exec akash-provider-0 -c provider -- \
  provider-services migrate gateway --to nginx
kubectl -n akash-services scale deployment operator-hostname --replicas=1
```

The hostname operator log then shows `"gateway_implementation":"nginx"`.

---

## STEP 8: Remove NGINX Gateway Fabric

Once you no longer need to roll back:

```bash
helm uninstall ngf -n nginx-gateway
kubectl delete gatewayclass nginx
kubectl get crd -o name | grep gateway.nginx.org | xargs kubectl delete
```

The akash-gateway chart only renders its NGF policies while the Gateway is on NGF, so nothing else references them.

---

## What changes for deployments

Requests reach tenant containers as they did through NGF:

- `X-Real-IP`, `X-Forwarded-Host` and `X-Forwarded-Port` are set by the gateway; values a client sends are replaced.
- The client's address is appended to `X-Forwarded-For`.
- Header names with underscores are dropped.
- Encoded slashes (`%2F`) and repeated slashes are passed through unchanged.

Differences:

- Envoy resolves dot segments: `/a/../b` reaches the container as `/b`.
- SDL `http_options` are applied as Envoy settings:
  - `read_timeout` and `send_timeout` share one idle timeout per request, set to the larger of the two.
  - `next_timeout` is not applied.
  - Retries apply to idempotent requests only, unless `next_cases` includes `non_idempotent`.
  - `next_tries` is capped at 10.
  - The `timeout` and `invalid_header` retry cases are ignored.
  - `max_body_size` and the proxy buffer options are not applied.

---

## Troubleshooting

### The hostname operator restarts with `failed to resolve gateway provider`

With `gatewayProvider: auto`, the operator reads the Gateway at startup and stops if the Gateway doesn't exist or its class is neither Envoy Gateway nor NGF.

```bash
kubectl -n akash-gateway get gateway akash-gateway
kubectl get gatewayclass
```

Fix the Gateway, or set `gatewayApi.gatewayProvider` to `envoy` or `nginx` in the hostname operator's values.

### Envoy pods stay `Pending` after the switch

Another pod still holds the host ports, usually NGF's NGINX:

```bash
kubectl -n akash-gateway get daemonset
kubectl -n akash-gateway describe pod -l gateway.envoyproxy.io/owning-gateway-name=akash-gateway | grep -A3 Events
```

Delete NGF's NGINX DaemonSet.

### `migrate gateway` exits with an error

Don't switch the Gateway. The command lists the routes that failed or that Envoy can't serve. Fix them (or close the leases), run it again, and switch only once it exits without an error. Scale the hostname operator back to 1 in the meantime if you stop.

---

## Related resources

- [Gateway API migration](/docs/providers/operations/gateway-api-migration) (ingress-nginx to NGF)
- [akash-gateway chart](https://github.com/akash-network/helm-charts/tree/main/charts/akash-gateway)
- [Envoy Gateway documentation](https://gateway.envoyproxy.io/docs/)
