import { useState, type ReactNode } from "react";

import { BecomeProviderDialog } from "@/components/ecosystem-pages/providers-page/BecomeProviderDialog";

interface Props {
  className?: string;
  children?: ReactNode;
}

/** Opens the HomeNode / data center chooser from a static tile. */
export function ProvideComputeTrigger({ className, children }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={className}
      >
        {children}
      </button>
      <BecomeProviderDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
