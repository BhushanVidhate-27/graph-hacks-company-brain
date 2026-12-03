import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  request,
  useSession,
  brainDescriptions,
  type Brain,
  type BrainKind,
  type BrainDocument,
  type Match,
  type AgentKey,
} from "@/lib/helio-api";
import { SignInPrompt } from "./AccountPages";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

const kinds: BrainKind[] = ["personal", "agent", "company"];
export function WorkspacePage() {
  const session = useSession();
  const client = useQueryClient();
  const list = useQuery({
    queryKey: ["helio-brains"],
    queryFn: () => request<{ brains: Brain[] }>("/api/brains"),
    enabled: !!session.data?.authenticated,
    retry: false,
  });
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const account = session.data?.account?.id;
  useEffect(() => {
    if (account) {
      try {
        setSelected(localStorage.getItem("helio:brain:" + account) || "");
      } catch {
        /* Browser storage is optional. */
      }
    }
  }, [account]);
  const brain = list.data?.brains.find((item) => item.id === selected) || list.data?.brains[0];
  async function create(kind: BrainKind) {
    setBusy(kind);
    setError("");
    try {
      const result = await request<{ brain: Brain }>("/api/brains/" + kind, {});
      await client.invalidateQueries({ queryKey: ["helio-brains"] });
      choose(result.brain.id);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }
  function choose(id: string) {
    setSelected(id);
    if (account) {
      try {
        localStorage.setItem("helio:brain:" + account, id);
      } catch {
        /* Keep the selected brain in memory. */
      }
    }
  }
  return (
    <div className="shell">
      <header className="workspace-header">
        <div>
          <h1>Your workspace.</h1>
          <p>Choose where this knowledge belongs.</p>
        </div>
        <a className="text-link" href="/account">
          Account & usage
        </a>
      </header>
      {session.isPending ? (
        <p className="loading">Checking your session…</p>
      ) : session.error ? (
        <p className="notice error" role="alert">
          {session.error.message}
        </p>
      ) : !session.data?.authenticated ? (
        <div className="page-content">
          <SignInPrompt />
        </div>
      ) : (
        <div className="workspace-layout">
          <aside className="brain-nav" aria-label="Choose a brain">
            {kinds.map((kind) => {
              const item = list.data?.brains.find((b) => b.kind === kind);
              return (
                <button
                  key={kind}
                  disabled={!!busy || list.isPending}
                  aria-pressed={brain?.kind === kind}
                  onClick={() => (item ? choose(item.id) : create(kind))}
                >
                  <strong>{brainDescriptions[kind].title}</strong>
                  <span>{busy === kind ? "Creating…" : item ? "Open brain" : "Create brain"}</span>
                </button>
              );
            })}
          </aside>
          <div className="workspace-panel">
            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            {list.isPending ? (
              <p className="loading">Loading your brains…</p>
            ) : list.error ? (
              <p role="alert" className="notice error">
                {list.error.message}{" "}
                <button className="text-button" onClick={() => list.refetch()}>
                  Try again
                </button>
              </p>
            ) : brain ? (
              <BrainPanel key={brain.id} brain={brain} />
            ) : (
              <div className="notice">
                <h2>Start with one brain.</h2>
                <p>Choose Personal, Agent or Company to create your first workspace.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
function BrainPanel({ brain }: { brain: Brain }) {
  const client = useQueryClient();
  const documents = useQuery({
    queryKey: ["helio-documents", brain.id],
    queryFn: () =>
      request<{ documents: BrainDocument[] }>("/api/brains/" + brain.id + "/documents"),
  });
  const [submitted, setSubmitted] = useState("");
  const matches = useQuery({
    queryKey: ["helio-retrieval", brain.id, submitted],
    queryFn: ({ signal }) =>
      request<{ results: Match[] }>(
        "/api/brains/" + brain.id + "/retrieve",
        { query: submitted },
        "POST",
        signal,
      ),
    enabled: !!submitted,
    retry: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = fileInput.current?.files?.[0];
    if (!file) return;
    setError("");
    setSuccess("");
    if (file.size > 20 * 1024 * 1024) {
      setError("Choose a file smaller than 20 MB.");
      return;
    }
    if (!/\.(pdf|docx|txt|md|csv)$/i.test(file.name)) {
      setError("Choose a PDF, DOCX, TXT, Markdown or CSV document.");
      return;
    }
    setBusy(true);
    try {
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
        reader.onerror = () => reject(new Error("This file could not be read."));
        reader.readAsDataURL(file);
      });
      await request("/api/brains/" + brain.id + "/upload", {
        filename: file.name,
        content_b64: content,
      });
      await client.invalidateQueries({ queryKey: ["helio-documents", brain.id] });
      setSubmitted("");
      if (fileInput.current) fileInput.current.value = "";
      setSuccess(file.name + " was added to this brain.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <section>
        <h2>{brainDescriptions[brain.kind].title} brain</h2>
        <p>{brainDescriptions[brain.kind].detail}</p>
        <p className="form-help">
          Original storage:{" "}
          {brain.storage?.mode === "device"
            ? "This backend device"
            : brain.storage?.mode === "user_cloud"
              ? (brain.storage.provider || "Your cloud") + " / " + (brain.storage.bucket || "")
              : brain.storage?.configured
                ? "Backend storage"
                : "Not configured"}
          . Extracted text is kept in the application database.
        </p>
      </section>
      <section>
        <h2>Find a source.</h2>
        <p>Search the documents in this brain for relevant passages.</p>
        <form
          className="search-form"
          onSubmit={(event) => {
            event.preventDefault();
            const query = String(new FormData(event.currentTarget).get("query") || "").trim();
            if (query === submitted) void matches.refetch();
            else setSubmitted(query);
          }}
        >
          <input
            name="query"
            aria-label="Search this brain"
            placeholder="What do you want to find?"
            required
            maxLength={500}
          />
          <button className="button primary" disabled={matches.isFetching}>
            {matches.isFetching ? "Searching…" : "Search brain"}
          </button>
        </form>
        {matches.error && (
          <p className="notice error" role="alert">
            {matches.error.message}
          </p>
        )}
        {submitted && !matches.isFetching && matches.data && (
          <div aria-live="polite">
            <p className="form-help">{matches.data.results.length} matching passages</p>
            {matches.data.results.length ? (
              matches.data.results.map((match) => (
                <article className="match" key={match.chunk_id}>
                  <p>{match.text}</p>
                  <a
                    className="text-link"
                    href={
                      "/api/brains/" +
                      brain.id +
                      "/documents/" +
                      encodeURIComponent(match.document_id) +
                      "/original"
                    }
                  >
                    Open original source
                  </a>
                </article>
              ))
            ) : (
              <p className="notice">
                No matching passages. Try a specific phrase from a document you have uploaded.
              </p>
            )}
          </div>
        )}
      </section>
      <section>
        <h2>Add a document.</h2>
        <p>PDF, DOCX, TXT, Markdown or CSV · Up to 20 MB.</p>
        <form className="form-fields" style={{ marginTop: 20 }} onSubmit={upload}>
          <label>
            Document
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.docx,.txt,.md,.csv"
              required
              disabled={busy}
            />
          </label>
          <div>
            <button className="button" disabled={busy}>
              {busy ? "Processing document…" : "Upload to this brain"}
            </button>
          </div>
        </form>
        {error && (
          <p role="alert" className="notice error">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="notice success">
            {success}
          </p>
        )}
        <div style={{ marginTop: 28 }}>
          {documents.isPending ? (
            <p className="loading">Loading documents…</p>
          ) : documents.error ? (
            <p role="alert" className="notice error">
              {documents.error.message}
            </p>
          ) : documents.data?.documents.length ? (
            documents.data.documents.map((doc) => (
              <div className="document-row" key={doc.id}>
                <div>
                  {doc.title}
                  <small>{doc.status}</small>
                </div>
                <a
                  className="text-link"
                  href={
                    "/api/brains/" +
                    brain.id +
                    "/documents/" +
                    encodeURIComponent(doc.id) +
                    "/original"
                  }
                >
                  Original
                </a>
              </div>
            ))
          ) : (
            <p className="notice">No documents yet. Upload your first source above.</p>
          )}
        </div>
      </section>
      {brain.kind === "agent" && <AgentKeys brain={brain} />}
      <StorageSettings brain={brain} />
    </>
  );
}
function AgentKeys({ brain }: { brain: Brain }) {
  const keys = useQuery({
    queryKey: ["helio-keys"],
    queryFn: () => request<{ keys: AgentKey[] }>("/api/keys"),
  });
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function create() {
    setBusy(true);
    setError("");
    try {
      const result = await request<{ key: string }>("/api/brains/" + brain.id + "/keys", {
        name: "Agent memory",
      });
      setSecret(result.key);
      await keys.refetch();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function revoke(id: string) {
    setBusy(true);
    setError("");
    try {
      await request("/api/keys/" + encodeURIComponent(id), undefined, "DELETE");
      setSecret("");
      await keys.refetch();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>Agent access.</h2>
      <p>
        A key can retrieve context from this brain. Save the new key when it appears; its value is
        shown once.
      </p>
      <div className="button-row">
        <button className="button" onClick={create} disabled={busy || !!secret}>
          Create scoped key
        </button>
      </div>
      {secret && (
        <div className="notice">
          <p>Copy this key into your agent’s secret environment.</p>
          <pre className="secret">{secret}</pre>
          <button className="text-button" onClick={() => setSecret("")}>
            I have saved it · Hide key
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      {keys.error && (
        <p role="alert" className="notice error">
          {keys.error.message}
        </p>
      )}
      {keys.data?.keys
        .filter((key) => key.workspace_id === brain.workspace_id && !key.revoked_at)
        .map((key) => (
          <div className="key-row" key={key.id}>
            <div>
              {key.name}
              <small>{key.prefix}…</small>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button className="text-button" disabled={busy}>
                  Revoke
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Revoke this agent key?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Agents using this key will lose access immediately. You can create a new key
                    later.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep key</AlertDialogCancel>
                  <AlertDialogAction onClick={() => revoke(key.id)}>Revoke key</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ))}
      <details style={{ marginTop: 20 }}>
        <summary>Agent retrieval request</summary>
        <pre>
          {"POST /api/brains/" +
            brain.id +
            '/retrieve\nAuthorization: Bearer YOUR_AGENT_KEY\nContent-Type: application/json\n\n{"query":"What should I remember?"}'}
        </pre>
      </details>
    </section>
  );
}
function StorageSettings({ brain }: { brain: Brain }) {
  const client = useQueryClient();
  const providers = useQuery({
    queryKey: ["helio-storage-providers"],
    queryFn: () =>
      request<{ local_mode: boolean; cloud_connections_enabled: boolean }>(
        "/api/storage/providers",
      ),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  async function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const data = Object.fromEntries(new FormData(element));
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await request("/api/brains/" + brain.id + "/storage", data, "PUT");
      element.reset();
      await client.invalidateQueries({ queryKey: ["helio-brains"] });
      setSuccess(
        "Bucket access verified. New originals will use this connection. Existing originals keep their stored location.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>Storage you control.</h2>
      <p>
        Connect an existing B2 or R2 bucket on a hosted backend. Your provider’s limits and charges
        apply.
      </p>
      {providers.isPending ? (
        <p className="loading">Checking storage availability…</p>
      ) : providers.error ? (
        <p role="alert" className="notice error">
          {providers.error.message}
        </p>
      ) : providers.data?.local_mode ? (
        <p className="notice">
          This backend runs in device mode. Originals are stored on the device running Mapple. Cloud
          connections are available on a configured hosted deployment.
        </p>
      ) : !providers.data?.cloud_connections_enabled ? (
        <p className="notice">
          Cloud storage connections are not enabled on this deployment. The operator must configure
          secure credential storage first.
        </p>
      ) : (
        <details style={{ marginTop: 24 }}>
          <summary>Connect your bucket</summary>
          <form onSubmit={connect} className="form-fields form-panel">
            <label>
              Provider
              <select name="provider">
                <option value="b2">Backblaze B2</option>
                <option value="r2">Cloudflare R2</option>
              </select>
            </label>
            <label>
              Bucket name
              <input name="bucket" required minLength={3} maxLength={63} autoComplete="off" />
            </label>
            <label>
              S3 endpoint URL
              <input
                type="url"
                name="endpoint_url"
                placeholder="https://s3.your-region.backblazeb2.com"
                required
                autoComplete="off"
              />
            </label>
            <label>
              Region
              <input
                name="region"
                placeholder="Your B2 region, or auto for R2"
                required
                maxLength={40}
              />
            </label>
            <label>
              Access key ID
              <input name="access_key_id" type="password" required autoComplete="off" />
            </label>
            <label>
              Secret access key
              <input name="secret_access_key" type="password" required autoComplete="off" />
            </label>
            <p className="form-help">
              Mapple verifies a write, read and delete before saving the encrypted credentials.
              Existing documents are not moved.
            </p>
            <button className="button primary" disabled={busy}>
              {busy ? "Verifying bucket…" : "Verify & connect"}
            </button>
          </form>
        </details>
      )}
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="notice success">
          {success}
        </p>
      )}
    </section>
  );
}
