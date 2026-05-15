import { QueryProvider } from "../query-provider";
import { ProjectsDashboard } from "@/components/projects/projects-dashboard";

export default function DashboardPage() {
  return (
    <QueryProvider>
      <ProjectsDashboard />
    </QueryProvider>
  );
}
