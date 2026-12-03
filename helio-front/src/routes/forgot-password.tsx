import { createFileRoute } from "@tanstack/react-router";
import { RecoveryPage } from "@/components/site/RecoveryPages";
export const Route = createFileRoute("/forgot-password")({ head: () => ({ meta: [{ title: "forgot-password — Mapple" }, { name: "robots", content: "noindex" }] }), component: () => <RecoveryPage /> });
