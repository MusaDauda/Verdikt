import { ArrowUpRight } from "lucide-react";

interface Props {
  txHash: string;
  label?: string;
  className?: string;
}

const BASE = "https://shannon-explorer.somnia.network/tx/";

export function ExplorerLink({ txHash, label, className }: Props) {
  return (
    <a
      href={`${BASE}${txHash}`}
      target="_blank"
      rel="noreferrer noopener"
      className={`inline-flex items-center gap-[6px] transition-colors hover:text-[var(--text)] ${className ?? ""}`}
      style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-muted)" }}
    >
      <span>{label ?? `${txHash.slice(0, 8)}…${txHash.slice(-6)}`}</span>
      <ArrowUpRight size={12} />
    </a>
  );
}
