import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "@/components/site/PaymentPages";
export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [{ title: "pricing — Helio" }, { name: "robots", content: "noindex" }] }),
  component: () => <PricingPage />,
});
