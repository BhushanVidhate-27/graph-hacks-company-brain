import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/access")({ beforeLoad: () => { throw redirect({ to: "/signup", replace: true }); }, head: () => ({ meta: [{ title: "Create an account — Mapple" }] }) });
