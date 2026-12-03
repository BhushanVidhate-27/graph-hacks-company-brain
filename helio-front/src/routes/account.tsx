import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/site/AccountPages";
export const Route = createFileRoute("/account")({ head: () => ({ meta: [{ title: "account — Mapple" }, { name: "robots", content: "noindex" }] }), component: () => <AccountPage /> });
