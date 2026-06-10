import { useCallback, useEffect, useMemo, useState } from "react";
import { RouterProvider, useRouter } from "./router/RouterContext";
import { WalletCtx, type WalletState } from "./chain/useWallet";
import { useProfile } from "./chain/useChain";
import { chain, seedDemoChain, getLiveChain, setChainMode } from "./chain";
import { BrowserProvider, Network } from "ethers";
import { AppShell } from "./components/shell/AppShell";
import { LandingScreen } from "./screens/LandingScreen";
import { RoleSelectScreen } from "./screens/RoleSelectScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { JobBoardScreen } from "./screens/JobBoardScreen";
import { JobDetailScreen } from "./screens/JobDetailScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { PostJobScreen } from "./screens/PostJobScreen";
import { LeaderboardScreen } from "./screens/LeaderboardScreen";
import type { Address, Role } from "./chain/types";

import "../styles/fonts.css";
import "../styles/theme.css";

// Original mock seed
seedDemoChain();

const SOMNIA_CHAIN_ID = 50312;
const SOMNIA_CHAIN_HEX = "0x" + SOMNIA_CHAIN_ID.toString(16);
const SOMNIA_RPC = "https://dream-rpc.somnia.network";
const SOMNIA_PARAMS = {
  chainId: SOMNIA_CHAIN_HEX,
  chainName: "Somnia Testnet",
  nativeCurrency: { name: "STT", symbol: "STT", decimals: 18 },
  rpcUrls: [SOMNIA_RPC],
  blockExplorerUrls: ["https://shannon-explorer.somnia.network"],
};

function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<Address | null>(null);
  const [role, setRoleState] = useState<Role | null>(null);
  const [hasProfile, setHasProfile] = useState(false);
  const profile = useProfile(address);

  useEffect(() => {
    if (profile && !role) {
      setRoleState(profile.role);
      setHasProfile(true);
    }
  }, [profile, role]);

  const connect = useCallback((addr: Address) => {
    setChainMode("mock");  // demo identities are for mock only (no real signer)
    setAddress(addr);
    const p = chain.getProfile(addr);
    if (p) {
      setRoleState(p.role);
      setHasProfile(true);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setRoleState(null);
    setHasProfile(false);
    try { getLiveChain().setSigner(null); } catch {}
  }, []);

  // Real (injected) web3 connect - this is what makes writes real on-chain txs.
  // We use the injected provider for signing AND as the read provider when connected.
  // We attempt to switch to the expected chain but degrade gracefully (useful for local hardhat too).
  const connectRealWallet = useCallback(async () => {
    const eth = (window as any).ethereum;
    if (!eth) {
      alert("No injected wallet found (MetaMask, Rabby, etc.). Install one and refresh.");
      return;
    }
    try {
      // Create the injected provider with an explicit Somnia Network that has ensAddress: null.
      // We also patch detectNetwork, getNetwork, and resolveName to guarantee ethers v6
      // never attempts ENS resolution (getEnsAddress) on this custom chain.
      const somniaNet = Network.from({
        name: "somnia-testnet",
        chainId: 50312,
        ensAddress: null,
      });

      const injectedProvider = new BrowserProvider(eth, somniaNet);

      // Apply strong no-ENS patches immediately (defineProperty for durability).
      try {
        Object.defineProperty(injectedProvider, "detectNetwork", {
          value: async () => somniaNet,
          writable: true,
          configurable: true,
        });
        if (typeof (injectedProvider as any).getNetwork === "function") {
          Object.defineProperty(injectedProvider, "getNetwork", {
            value: async () => somniaNet,
            writable: true,
            configurable: true,
          });
        }
        if (typeof (injectedProvider as any).resolveName === "function") {
          Object.defineProperty(injectedProvider, "resolveName", {
            value: async (name: string) =>
              name && typeof name === "string" && name.toLowerCase().startsWith("0x") ? name : null,
            writable: true,
            configurable: true,
          });
        }
      } catch {
        (injectedProvider as any).detectNetwork = async () => somniaNet;
      }

      const accounts: string[] = await eth.request({ method: "eth_requestAccounts" });
      if (!accounts || accounts.length === 0) return;

      // Best-effort switch/add using the constants from config (Somnia by default).
      // If you're on local hardhat node, this may warn but we still proceed.
      try {
        await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: SOMNIA_CHAIN_HEX }] });
      } catch (switchErr: any) {
        if (switchErr?.code === 4902) {
          try {
            await eth.request({ method: "wallet_addEthereumChain", params: [SOMNIA_PARAMS] });
          } catch (addErr) {
            console.warn("Could not add expected chain. Proceeding on current wallet network.", addErr);
          }
        } else {
          console.warn("Could not switch to expected chain. Proceeding on current wallet network.", switchErr);
        }
      }

      const signer = await injectedProvider.getSigner();
      const realAddr = (await signer.getAddress()) as Address;

      // Re-apply full no-ENS patches (including resolveName) to the provider behind the signer.
      // RealChain.setSigner will also run _ensureNoEnsNetwork which now does the same.
      const sp = (signer as any).provider;
      if (sp) {
        const net2 = Network.from({ name: "somnia-testnet", chainId: 50312, ensAddress: null });
        try {
          Object.defineProperty(sp, "detectNetwork", {
            value: async () => net2,
            writable: true,
            configurable: true,
          });
          if (typeof (sp as any).getNetwork === "function") {
            Object.defineProperty(sp, "getNetwork", {
              value: async () => net2,
              writable: true,
              configurable: true,
            });
          }
          if (typeof (sp as any).resolveName === "function") {
            Object.defineProperty(sp, "resolveName", {
              value: async (name: string) =>
                name && typeof name === "string" && name.toLowerCase().startsWith("0x") ? name : null,
              writable: true,
              configurable: true,
            });
          }
        } catch {
          (sp as any).detectNetwork = async () => net2;
        }
      }

      // Update the live RealChain with the *injected* provider (reads) + signer (writes).
      const liveInst = getLiveChain();
      liveInst.setProvider(injectedProvider);
      liveInst.setSigner(signer);

      setChainMode("live");

      setAddress(realAddr);
      // Force a profile fetch to populate caches/meta for role
      chain.getProfile(realAddr); // fire and forget, will notify and trigger effects
      const p = chain.getProfile(realAddr);
      if (p && p.role) {
        setRoleState(p.role);
        setHasProfile(true);
      } else {
        // First time real wallet or no role meta yet: default and guide to role-select to pick employer (creates on-chain profile)
        setRoleState("candidate");
        setHasProfile(false);
      }
    } catch (e: any) {
      console.error("Injected web3 connect error", e);
      alert("Failed to connect injected wallet: " + (e?.message || "See console for details. Make sure your wallet is unlocked and on a network that has the contracts deployed."));
    }
  }, []);

  const value = useMemo<WalletState>(
    () => ({
      connected: !!address,
      address,
      role,
      hasProfile,
      connect,
      disconnect,
      setRole: setRoleState,
      setHasProfile,
      connectRealWallet,
    }),
    [address, role, hasProfile, connect, disconnect, connectRealWallet],
  );

  return <WalletCtx.Provider value={value}>{children}</WalletCtx.Provider>;
}

function RoutedView() {
  const { route } = useRouter();
  switch (route.name) {
    case "landing":
      return <LandingScreen />;
    case "role-select":
      return <RoleSelectScreen />;
    case "dashboard":
      return <AppShell><DashboardScreen /></AppShell>;
    case "jobs":
      return <AppShell><JobBoardScreen /></AppShell>;
    case "job":
      return <AppShell><JobDetailScreen id={route.id} /></AppShell>;
    case "profile":
      return <AppShell><ProfileScreen addr={route.addr} /></AppShell>;
    case "post-job":
      return <AppShell><PostJobScreen /></AppShell>;
    case "leaderboard":
      return <AppShell><LeaderboardScreen /></AppShell>;
    default:
      return <LandingScreen />;
  }
}

export default function App() {
  return (
    <WalletProvider>
      <RouterProvider>
        <RoutedView />
      </RouterProvider>
    </WalletProvider>
  );
}
