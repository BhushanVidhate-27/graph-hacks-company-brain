import { createFileRoute } from "@tanstack/react-router";
import { RecoveryPage } from "@/components/site/RecoveryPages";
export const Route = createFileRoute("/reset-password")({ head: () => ({ meta: [{ title: "reset-password — Mapple" }, { name: "robots", content: "noindex" }] }), component: () => <RecoveryPage reset /> });
