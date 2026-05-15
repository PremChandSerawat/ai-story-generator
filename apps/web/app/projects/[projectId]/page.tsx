import { use } from "react";
import { QueryProvider } from "../../query-provider";
import { ProjectWorkspace } from "@/components/workspace/project-workspace";

export default function WorkspacePage({
  params,
}: {
  params: Promise<{ projectId: string }> | { projectId: string };
}) {
  const { projectId } = "projectId" in params ? params : use(params);

  return (
    <QueryProvider>
      <ProjectWorkspace projectId={projectId} />
    </QueryProvider>
  );
}
