import { createFileRoute } from "@tanstack/react-router";
import { CheckoutPage } from "@/components/site/PaymentPages";
export const Route = createFileRoute("/pay")({
  head: () => ({ meta: [{ title: "pay — Mapple" }, { name: "robots", content: "noindex" }] }),
  component: () => <CheckoutPage />,
});
