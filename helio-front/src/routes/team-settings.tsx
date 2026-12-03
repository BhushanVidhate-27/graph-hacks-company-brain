import { createFileRoute } from "@tanstack/react-router";
import { TeamPage } from "@/components/site/RecoveryPages";
export const Route = createFileRoute("/team-settings")({ head: () => ({ meta: [{ title: "team-settings — Mapple" }, { name: "robots", content: "noindex" }] }), component: () => <TeamPage /> });
