import { useState, type FormEvent } from "react";
import { request } from "@/lib/helio-api";
export function FeedbackForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true);
    setError("");
    setSent(false);
    try {
      await request("/api/analytics/feedback", {
        category: fields.get("category"),
        message: fields.get("message"),
      });
      setSent(true);
      form.reset();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="form-panel mt-12 max-w-xl">
      <h2>Help shape Mapple</h2>
      <p className="form-help">
        Send an idea or report a problem. Leave out passwords, API keys and private documents.
      </p>
      <form className="form-fields mt-6" onSubmit={send}>
        <label>
          Feedback type
          <select name="category">
            <option value="idea">Idea</option>
            <option value="problem">Problem</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>
          Your feedback
          <textarea name="message" required minLength={5} maxLength={2000} />
        </label>
        <button className="button" disabled={busy}>
          {busy ? "Sending…" : "Send feedback"}
        </button>
      </form>
      {sent && (
        <p className="notice success" role="status">
          Your feedback was saved. Thank you.
        </p>
      )}
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
