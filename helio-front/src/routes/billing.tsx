import { createFileRoute } from "@tanstack/react-router";
import { BillingPage } from "@/components/site/PaymentPages";
export const Route = createFileRoute("/billing")({
  head: () => ({ meta: [{ title: "billing — Helio" }, { name: "robots", content: "noindex" }] }),
  component: () => <BillingPage />,
});
