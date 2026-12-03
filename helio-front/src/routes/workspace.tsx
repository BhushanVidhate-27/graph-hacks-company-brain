import { createFileRoute } from "@tanstack/react-router";
import { WorkspacePage } from "@/components/site/WorkspacePage";
export const Route = createFileRoute("/workspace")({ head: () => ({ meta: [{ title: "workspace — Mapple" }, { name: "robots", content: "noindex" }] }), component: () => <WorkspacePage /> });
