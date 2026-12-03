import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "@/components/site/PaymentPages";
export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [{ title: "pricing — Mapple" }, { name: "robots", content: "noindex" }] }),
  component: () => <PricingPage />,
});
