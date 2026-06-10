import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Route =
  | { name: "landing" }
  | { name: "role-select" }
  | { name: "dashboard" }
  | { name: "jobs" }
  | { name: "job"; id: number }
  | { name: "profile"; addr?: string }
  | { name: "post-job" }
  | { name: "leaderboard" };

interface RouterState {
  route: Route;
  navigate: (r: Route, options?: { replace?: boolean }) => void;
  back: () => void;
}

const RouterCtx = createContext<RouterState | null>(null);

function routeNameToPath(name: Route["name"]): string {
  if (name === "role-select") return "/choose-role";
  if (name === "landing") return "/";
  return "/" + name.replace(/_/g, "-");
}

function pathToRouteName(pathname: string): Route["name"] {
  const p = pathname.replace(/^\//, "").replace(/-/g, "_") || "landing";
  if (p === "choose_role" || p === "role_select") return "role-select";
  if (["landing", "dashboard", "jobs", "post-job", "leaderboard"].includes(p)) return p as any;
  if (p === "job" || p.startsWith("job")) return "job"; // id not restored from url for simplicity
  if (p === "profile") return "profile";
  return "landing";
}

export function RouterProvider({ children, initial = { name: "landing" } as Route }: { children: ReactNode; initial?: Route }) {
  const initialFromUrl = () => {
    try {
      const name = pathToRouteName(window.location.pathname);
      // for job we can't easily get id from path without more parsing, default ok
      return { name } as Route;
    } catch {
      return initial;
    }
  };

  const [stack, setStack] = useState<Route[]>([initialFromUrl()]);

  const route = stack[stack.length - 1];

  const navigate = useCallback((r: Route, options?: { replace?: boolean }) => {
    setStack((s) => {
      if (options?.replace && s.length > 0) {
        return [...s.slice(0, -1), r];
      }
      return [...s, r];
    });
  }, []);

  const back = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);

  // Sync current route to browser URL (so / becomes /choose-role etc when navigating)
  useEffect(() => {
    const desired = routeNameToPath(route.name);
    if (window.location.pathname !== desired) {
      window.history.pushState({ route: route.name }, "", desired);
    }
  }, [route.name]);

  // Listen to browser back/forward
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const name = pathToRouteName(window.location.pathname);
      setStack((current) => {
        // simple: set to single entry for the current url route
        return [{ name } as Route];
      });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const value = useMemo(() => ({ route, navigate, back }), [route, navigate, back]);
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>;
}

export function useRouter(): RouterState {
  const c = useContext(RouterCtx);
  if (!c) throw new Error("RouterCtx missing");
  return c;
}
