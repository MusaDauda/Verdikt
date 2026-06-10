import type { ReactNode } from "react";

interface Props {
  title: string;
  body?: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, body, action, icon }: Props) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-[14px] rounded-[14px] py-[64px] px-[24px] text-center"
      style={{ border: "1px dashed var(--border-strong)", background: "rgba(21,26,35,0.5)" }}
    >
      <div className="grid place-items-center rounded-full" style={{ width: 56, height: 56, background: "var(--surface-2)", color: "var(--text-muted)" }}>
        {icon ?? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M4 7h16M4 12h10M4 17h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <div className="flex flex-col gap-[4px]">
        <h3 style={{ fontFamily: "var(--font-sans)", fontSize: 16, fontWeight: 500, color: "var(--text)" }}>{title}</h3>
        {body && <p style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-muted)", maxWidth: 360 }}>{body}</p>}
      </div>
      {action}
    </div>
  );
}
