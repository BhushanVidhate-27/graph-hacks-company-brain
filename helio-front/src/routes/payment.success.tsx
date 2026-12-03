import { createFileRoute } from "@tanstack/react-router";
import { PaymentResultPage } from "@/components/site/PaymentPages";
export const Route = createFileRoute("/payment/success")({ head: () => ({ meta: [{ title: "payment success — Helio" }, { name: "robots", content: "noindex" }] }), component: () => <PaymentResultPage /> });
