---
categories: ["Providers", "Operations"]
tags:
  [
    "Gateway API",
    "Envoy Gateway",
    "NGINX Gateway Fabric",
    "Upgrade",
    "Networking",
    "Kubernetes",
  ]
weight: 4
title: "Upgrade to provider v0.17 (Envoy Gateway)"
linkTitle: "Upgrade to v0.17 (Envoy Gateway)"
description: "Upgrade the provider to v0.17 and move tenant traffic from NGINX Gateway Fabric to Envoy Gateway"
---

**Upgrade the provider to v0.17 and move tenant traffic from NGINX Gateway Fabric (NGF) to Envoy Gateway.**

Envoy Gateway is the default gateway from provider v0.17. The upgrade installs Envoy Gateway next to NGF, upgrades the charts, then moves every tenant route to Envoy and switches the Gateway over. NGF stays installed until you are sure you won't roll back.

**Time:** About 30 minutes of preparation with no traffic impact, then a short window of about 10–20 seconds in which tenant traffic and the provider ports are down.

---

## Before you begin

- The provider runs on Gateway API with NGF and the [akash-gateway](https://github.com/akash-network/helm-charts/tree/main/charts/akash-gateway) chart. If it still uses ingress-nginx, complete the [Gateway API migration](/docs/providers/operations/gateway-api-migration) first: provider v0.17 has no ingress-nginx support, and its charts refuse to install in Ingress mode (`gatewayApi.enabled: false`).
- `kubectl` and Helm 4 on the control plane node.
- Your complete `provider.yaml` and price script in `/root/provider`, as in [Provider installation](/docs/providers/setup-and-installation/kubespray/provider-installation).
- `crictl` on the nodes that serve tenant traffic (installed with Kubespray).

No firewall change: Envoy serves the same host ports as NGF (80, 443, 8443, 8444).

**Order matters.** Envoy Gateway is installed before the charts are upgraded: the akash-gateway chart creates Envoy resources by default, which need Envoy Gateway's CRDs, and the switch needs its controller running.

---

## STEP 1: Install the Gateway API and Envoy Gateway CRDs

Install the Envoy Gateway CRDs and Gateway API v1.6.1 (experimental channel, which includes `TCPRoute`), the version Envoy Gateway v1.9.3 is built against. Apply them server-side: some CRDs are too large for client-side apply. `--force-conflicts` lets server-side apply take over the Gateway API CRDs that NGF installed.

```bash
helm template eg-crds oci://docker.io/envoyproxy/gateway-crds-helm --version v1.9.3 \
  --set crds.gatewayAPI.enabled=true \
  --set crds.gatewayAPI.channel=experimental \
  --set crds.envoyGateway.enabled=true \
  | kubectl apply --server-side --force-conflicts -f -
```

If NGF installed Gateway API v1.7.0, this replaces it with v1.6.1; NGF keeps working on v1.6.1. Check the version and that NGF still programs the Gateway:

```bash
kubectl get crd gateways.gateway.networking.k8s.io \
  -o jsonpath='{.metadata.annotations.gateway\.networking\.k8s\.io/bundle-version}{"\n"}'
kubectl -n akash-gateway get gateway akash-gateway
```

**Expected output:** `v1.6.1`, and the Gateway with `PROGRAMMED` `True`.

---

## STEP 2: Install the Envoy Gateway controller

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

## STEP 3: Prepare

### Update Helm Repo

```bash
helm repo update akash
helm search repo akash | grep -E "provider|operator|akash-gateway"
```

**Expected output:**

```
akash/akash-gateway               1.3.0
akash/akash-hostname-operator     20.0.0          0.17.0
akash/akash-inventory-operator    20.0.0          0.17.0
akash/akash-ip-operator           20.0.0          0.17.0
akash/provider                    20.0.0          0.17.0
```

### Back Up

```bash
cd /root/provider
for i in $(helm list -n akash-services -q | grep -vw akash-node); do helm -n akash-services get values $i > ${i}.pre-v0.17.0.values; done
helm -n akash-gateway get values akash-gateway > akash-gateway.pre-v0.17.0.values
kubectl get httproutes,snippetsfilters -A -l akash.network=true -o yaml > routes.pre-v0.17.0.yaml
```

### Pre-Pull the Envoy Image

On every node that serves tenant traffic, to shorten the cutover window:

```bash
crictl pull docker.io/envoyproxy/envoy:distroless-v1.39.6
```

---

## STEP 4: Upgrade akash-gateway, still on NGF

The chart now defaults to Envoy Gateway. Keep the Gateway on NGF for now with `gateway.gatewayClassName=nginx`: the switch happens in STEP 6, after the routes are migrated. This upgrade creates the `envoy` GatewayClass and its settings; nothing uses them yet.

```bash
cd /root/provider
helm upgrade akash-gateway akash/akash-gateway \
  -n akash-gateway \
  --version 1.3.0 \
  -f provider.yaml \
  --set gateway.gatewayClassName=nginx
```

```bash
kubectl get gatewayclass envoy
kubectl -n akash-gateway get gateway akash-gateway
```

The `envoy` GatewayClass is `ACCEPTED` `True`, and the Gateway still uses class `nginx` with `PROGRAMMED` `True`.

> The chart refuses to change the class of an existing Gateway unless `gateway.confirmClassChange=true` is set. If you forget `gateway.gatewayClassName=nginx`, the upgrade fails with an error instead of moving traffic.

---

## STEP 5: Upgrade the operators and the provider

The hostname operator and provider charts detect the gateway from the Gateway's class when they start (`gatewayApi.gatewayProvider: auto`). After this step they still run on NGF.

```bash
helm -n akash-services upgrade akash-hostname-operator akash/akash-hostname-operator \
  --version 20.0.0 --reuse-values
helm -n akash-services upgrade inventory-operator akash/akash-inventory-operator \
  --version 20.0.0 --reuse-values
```

**With IP leasing (MetalLB):**

```bash
helm -n akash-services upgrade akash-ip-operator akash/akash-ip-operator \
  --version 20.0.0 --reuse-values
```

```bash
kubectl apply -f https://raw.githubusercontent.com/akash-network/provider/v0.17.0/pkg/apis/akash.network/crd.yaml

helm upgrade akash-provider akash/provider \
  -n akash-services \
  --version 20.0.0 \
  -f provider.yaml \
  --set bidpricescript="$(cat price_script.sh | openssl base64 -A)"
```

Check the images and the detected gateway:

```bash
kubectl -n akash-services get pods -o custom-columns='NAME:.metadata.name,IMAGE:.spec.containers[*].image'
kubectl -n akash-services logs deploy/operator-hostname | grep gateway_implementation
```

The images reference `0.17.0`, and the hostname operator log shows `"gateway_implementation":"nginx"`.

Then review the route changes the migration will make. This writes nothing:

```bash
kubectl -n akash-services exec akash-provider-0 -c provider -- \
  provider-services migrate gateway --to envoy --dry-run
```

---

## STEP 6: Migrate the routes and switch to Envoy

Run these steps one after the other. Tenant traffic is down from step 3 to step 4.

**1. Stop the hostname operator,** so it doesn't change routes during the migration:

```bash
kubectl -n akash-services scale deployment operator-hostname --replicas=0
```

**2. Migrate every tenant route to Envoy.** NGF keeps serving them, with gateway-wide defaults only. Continue only if the command exits without an error; otherwise scale the hostname operator back to 1 and see [Troubleshooting](#migrate-gateway-exits-with-an-error).

```bash
kubectl -n akash-services exec akash-provider-0 -c provider -- \
  provider-services migrate gateway --to envoy
```

**3. Switch the Gateway to Envoy. The outage starts:** NGF stops serving the Gateway and removes its NGINX pods, which frees the host ports for Envoy.

```bash
cd /root/provider
helm upgrade akash-gateway akash/akash-gateway \
  -n akash-gateway \
  --version 1.3.0 \
  -f provider.yaml \
  --set gateway.confirmClassChange=true
```

**4. Wait for Envoy. The outage ends** when the Gateway is programmed:

```bash
kubectl -n akash-gateway wait gateway/akash-gateway --for=condition=Programmed --timeout=5m
kubectl -n akash-gateway get daemonset,pods -o wide
```

The `akash-gateway` DaemonSet has a Ready pod on every node. If NGF's NGINX DaemonSet (`akash-gateway-nginx`) is still listed, delete the DaemonSet itself: deleting its pods only gets them recreated, and they hold the host ports.

```bash
kubectl -n akash-gateway delete daemonset akash-gateway-nginx
```

**5. Start the hostname operator:**

```bash
kubectl -n akash-services scale deployment operator-hostname --replicas=1
kubectl -n akash-services logs deploy/operator-hostname | grep gateway_implementation
```

The log shows `"gateway_implementation":"envoy"`: the operator detects the gateway when it starts. It then checks every route. The provider needs no restart.

Later upgrades of akash-gateway need no extra flags: `-f provider.yaml` keeps the Gateway on Envoy.

---

## STEP 7: Verify

**Routes:** every tenant route is accepted by Envoy Gateway.

```bash
kubectl get httproutes -A -l akash.network=true \
  -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"\t"}{range .status.parents[?(@.controllerName=="gateway.envoyproxy.io/gatewayclass-controller")].conditions[?(@.type=="Accepted")]}{.status}{end}{"\n"}{end}'
```

Every line ends in `True`.

**Policies:** deployments' `http_options` become BackendTrafficPolicies, which must be accepted.

```bash
kubectl get backendtrafficpolicies -A \
  -o jsonpath='{range .items[*]}{.metadata.namespace}/{.metadata.name}{"\t"}{.status.ancestors[0].conditions[?(@.type=="Accepted")].status}{"\n"}{end}'
```

**Traffic:** a few deployment hostnames answer on 80 and 443, including one custom domain. The provider answers on 8443:

```bash
curl -sk https://provider.<your-domain>:8443/status | jq .
```

Watch for deployment errors for an hour after the upgrade.

---

## Rolling back to NGF

Keep NGF installed until you no longer need to roll back. To move back, the Gateway switches first, then the routes are migrated:

```bash
cd /root/provider
kubectl -n akash-services scale deployment operator-hostname --replicas=0

helm upgrade akash-gateway akash/akash-gateway \
  -n akash-gateway \
  --version 1.3.0 \
  -f provider.yaml \
  --set gateway.gatewayClassName=nginx \
  --set gateway.confirmClassChange=true
kubectl -n akash-gateway wait gateway/akash-gateway --for=condition=Programmed --timeout=5m

kubectl -n akash-services exec akash-provider-0 -c provider -- \
  provider-services migrate gateway --to nginx
kubectl -n akash-services scale deployment operator-hostname --replicas=1
```

The hostname operator log then shows `"gateway_implementation":"nginx"`. Keep `--set gateway.gatewayClassName=nginx` on later akash-gateway upgrades until you move to Envoy again.

---

## STEP 8: Remove NGF

Once you no longer need to roll back:

```bash
helm uninstall ngf -n nginx-gateway
kubectl delete gatewayclass nginx
kubectl get crd -o name | grep gateway.nginx.org | xargs kubectl delete
```

The akash-gateway chart only creates its NGF settings while the Gateway is on NGF, so nothing else refers to them.

---

## What changes for deployments

Requests reach deployments as they did through NGF:

- `X-Real-IP`, `X-Forwarded-Host` and `X-Forwarded-Port` are set by the gateway; values a client sends are replaced.
- The client's address is appended to `X-Forwarded-For`.
- Header names with underscores are dropped.
- Encoded slashes (`%2F`) and repeated slashes are passed through unchanged.

Differences:

- Envoy resolves dot segments: `/a/../b` reaches the deployment as `/b`.
- SDL `http_options` are applied as Envoy settings:
  - `read_timeout` and `send_timeout` share one idle timeout per request, set to the larger of the two.
  - `next_timeout` is not applied.
  - Retries apply to idempotent requests only, unless `next_cases` includes `non_idempotent`.
  - `next_tries` is capped at 10.
  - The `timeout` and `invalid_header` retry cases are ignored.
  - `max_body_size` and the proxy buffer options are not applied.

---

## Troubleshooting

### The akash-gateway upgrade fails with "would switch it to ... and move all tenant traffic at once"

The chart protects a running Gateway from an accidental switch. In STEP 4, add `--set gateway.gatewayClassName=nginx`. In STEP 6 (or a rollback), add `--set gateway.confirmClassChange=true`.

### The akash-gateway upgrade fails with `no matches for kind "EnvoyProxy"`

The Envoy Gateway CRDs are missing: run [STEP 1](#step-1-install-the-gateway-api-and-envoy-gateway-crds) first.

### The hostname operator restarts with `failed to resolve gateway provider`

The operator reads the Gateway at startup and stops if the Gateway doesn't exist or its class is neither Envoy Gateway nor NGF.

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

Delete NGF's NGINX DaemonSet, as in STEP 6.

### `migrate gateway` exits with an error

Don't switch the Gateway. The command lists the routes that failed or that Envoy can't serve. Fix them (or close the leases) and run it again; switch only once it exits without an error. Scale the hostname operator back to 1 if you stop here: NGF keeps serving.

---

## Related resources

- [Provider installation](/docs/providers/setup-and-installation/kubespray/provider-installation) (new providers install Envoy Gateway from the start)
- [Gateway API migration](/docs/providers/operations/gateway-api-migration) (ingress-nginx to NGF, before this upgrade)
- [akash-gateway chart](https://github.com/akash-network/helm-charts/tree/main/charts/akash-gateway)
- [Envoy Gateway documentation](https://gateway.envoyproxy.io/docs/)
