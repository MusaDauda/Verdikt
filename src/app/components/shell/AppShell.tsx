import type { ReactNode } from "react";
import { TopNav } from "./TopNav";

interface Props {
  children: ReactNode;
  bare?: boolean;
}

export function AppShell({ children, bare = false }: Props) {
  return (
    <div className="min-h-screen w-full" style={{ background: "var(--bg)", color: "var(--text)" }}>
      {!bare && <TopNav />}
      <main className="mx-auto w-full max-w-[1180px] px-[24px] pb-[80px]">{children}</main>
    </div>
  );
}
