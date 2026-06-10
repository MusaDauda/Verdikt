import { useWallet } from "../chain/useWallet";
import { CandidateDashboard } from "../components/dashboard/CandidateDashboard";
import { EmployerDashboard } from "../components/dashboard/EmployerDashboard";

export function DashboardScreen() {
  const { role } = useWallet();
  if (role === "employer") return <EmployerDashboard />;
  return <CandidateDashboard />;
}
