import { createFileRoute } from "@tanstack/react-router";
import { PaymentResultPage } from "@/components/site/PaymentPages";
export const Route = createFileRoute("/payment/cancel")({ head: () => ({ meta: [{ title: "payment cancel — Mapple" }, { name: "robots", content: "noindex" }] }), component: () => <PaymentResultPage cancelled /> });
