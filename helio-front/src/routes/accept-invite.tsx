import { createFileRoute } from "@tanstack/react-router";
import { AcceptInvitePage } from "@/components/site/RecoveryPages";
export const Route = createFileRoute("/accept-invite")({ head: () => ({ meta: [{ title: "accept-invite — Mapple" }, { name: "robots", content: "noindex" }] }), component: () => <AcceptInvitePage /> });
