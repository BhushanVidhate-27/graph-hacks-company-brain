import { createFileRoute } from "@tanstack/react-router";
import { BillingPage } from "@/components/site/PaymentPages";
export const Route = createFileRoute("/billing")({
  head: () => ({ meta: [{ title: "billing — Mapple" }, { name: "robots", content: "noindex" }] }),
  component: () => <BillingPage />,
});
