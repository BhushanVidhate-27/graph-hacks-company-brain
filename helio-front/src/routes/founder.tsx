import { createFileRoute } from "@tanstack/react-router";
import { FounderPage } from "@/components/site/FounderPage";

export const Route = createFileRoute("/founder")({
  head: () => ({
    meta: [{ title: "Founder — Mapple" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: FounderPage,
});
