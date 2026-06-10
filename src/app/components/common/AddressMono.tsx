import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { Address } from "../../chain/types";

interface Props {
  address: Address | string;
  short?: boolean;
  copyable?: boolean;
  className?: string;
}

export function AddressMono({ address, short = true, copyable = true, className }: Props) {
  const [copied, setCopied] = useState(false);
  const addr = address ?? "";
  const display = short && addr.length > 12 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;

  const copy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1100);
  };

  return (
    <span
      className={`inline-flex items-center gap-[6px] ${className ?? ""}`}
      style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--text-muted)", letterSpacing: "0.02em" }}
    >
      <span>{display}</span>
      {copyable && (
        <button
          onClick={copy}
          aria-label="Copy address"
          className="grid place-items-center rounded-[4px] transition-colors hover:bg-[var(--surface-2)]"
          style={{ width: 18, height: 18, color: "var(--text-faint)" }}
        >
          {copied ? <Check size={11} color="var(--success)" /> : <Copy size={11} />}
        </button>
      )}
    </span>
  );
}
