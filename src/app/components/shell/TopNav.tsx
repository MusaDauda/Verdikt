import { motion } from "motion/react";
import { PlusCircle } from "lucide-react";
import { Wordmark } from "../brand/Sigil";
import { WalletButton } from "../wallet/WalletButton";
import { useRouter, type Route } from "../../router/RouterContext";
import { useWallet } from "../../chain/useWallet";

const NAV: { label: string; route: Route }[] = [
  { label: "Dashboard", route: { name: "dashboard" } },
  { label: "Jobs", route: { name: "jobs" } },
  { label: "Leaderboard", route: { name: "leaderboard" } },
];

export function TopNav() {
  const { route, navigate } = useRouter();
  const { connected, role } = useWallet();

  return (
    <header
      className="sticky top-0 z-30 w-full"
      style={{
        background: "rgba(11,14,20,0.82)",
        borderBottom: "1px solid var(--border-soft)",
        backdropFilter: "blur(16px) saturate(180%)",
        WebkitBackdropFilter: "blur(16px) saturate(180%)",
      }}
    >
      <div className="mx-auto flex h-[58px] max-w-[1200px] items-center justify-between px-6">
        {/* Logo */}
        <button
          onClick={() => navigate({ name: connected ? "dashboard" : "landing" }, { replace: true })}
          className="flex items-center transition-opacity hover:opacity-80"
        >
          <Wordmark />
        </button>

        {/* Center nav */}
        {connected && (
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = route.name === item.route.name;
              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.route, { replace: true })}
                  className="relative rounded-[8px] px-3.5 py-2 transition-colors"
                  style={{
                    fontFamily: "var(--font-sans)",
                    fontSize: 13,
                    fontWeight: active ? 500 : 400,
                    color: active ? "var(--text)" : "var(--text-muted)",
                    background: active ? "var(--surface)" : "transparent",
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-[8px]"
                      style={{ background: "var(--surface)", border: "1px solid var(--border-strong)" }}
                      transition={{ type: "spring", stiffness: 280, damping: 28 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}

            {role === "employer" && (
              <button
                onClick={() => navigate({ name: "post-job" })}
                className="ml-1 inline-flex items-center gap-1.5 rounded-[8px] px-3 py-2 transition-colors hover:bg-[var(--surface)]"
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: 13,
                  color: "var(--primary)",
                  border: "1px solid rgba(110,86,207,0.3)",
                  background: "rgba(110,86,207,0.06)",
                }}
              >
                <PlusCircle size={12} />
                Post a job
              </button>
            )}
          </nav>
        )}

        {/* Right */}
        <div className="flex items-center gap-3">
          <span
            className="hidden items-center gap-1.5 rounded-full px-2.5 py-1 md:inline-flex"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 9.5,
              color: "var(--text-faint)",
              letterSpacing: "0.14em",
              border: "1px solid var(--border-soft)",
              background: "var(--surface)",
            }}
          >
            <span style={{ width: 5, height: 5, borderRadius: 999, background: "var(--success)", display: "inline-block" }} />
            SOMNIA · 50312
          </span>
          <WalletButton size="sm" />
        </div>
      </div>
    </header>
  );
}
