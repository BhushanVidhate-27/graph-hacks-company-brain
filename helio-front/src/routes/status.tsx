import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHero } from "@/components/site/PageHero";
import { request } from "@/lib/helio-api";
export const Route = createFileRoute("/status")({
  head: () => ({ meta: [{ title: "Service readiness — Mapple" }] }),
  component: Status,
});
function Status() {
  const result = useQuery({
    queryKey: ["helio-readiness"],
    queryFn: () => request<{ status: string; database?: string; local_mode?: boolean }>("/ready"),
    retry: false,
    refetchInterval: 60000,
  });
  return (
    <>
      <PageHero
        eyebrow="Service status"
        title={
          result.isPending
            ? "Checking this service."
            : result.error
              ? "Service check unavailable."
              : result.data?.status === "ready"
                ? "The backend is ready."
                : "The backend needs attention."
        }
        sub="A live readiness check of this deployment. This does not verify every integration or represent an uptime guarantee."
      />
      <div className="shell page-content">
        <div className="form-panel glass">
          {result.error ? (
            <p className="notice error" role="alert">
              {result.error.message}
            </p>
          ) : result.data ? (
            <>
              <p>Status: {result.data.status}</p>
              {result.data.database && <p>Database: {result.data.database}</p>}
              <p className="form-help">
                Last checked: {new Date(result.dataUpdatedAt).toLocaleTimeString()}
              </p>
            </>
          ) : (
            <p className="loading">Waiting for the backend…</p>
          )}
          <button
            className="text-button"
            disabled={result.isFetching}
            onClick={() => result.refetch()}
          >
            {result.isFetching ? "Checking…" : "Check again"}
          </button>
        </div>
      </div>
    </>
  );
}
