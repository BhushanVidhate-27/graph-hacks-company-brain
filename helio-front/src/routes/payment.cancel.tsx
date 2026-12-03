import { createFileRoute } from "@tanstack/react-router";
import { PaymentResultPage } from "@/components/site/PaymentPages";
export const Route = createFileRoute("/payment/cancel")({ head: () => ({ meta: [{ title: "payment cancel — Helio" }, { name: "robots", content: "noindex" }] }), component: () => <PaymentResultPage cancelled /> });
