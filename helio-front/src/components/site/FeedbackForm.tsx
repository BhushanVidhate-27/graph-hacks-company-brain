import { useState, type FormEvent } from "react";
import { request } from "@/lib/helio-api";
import { ArrowRight, Check } from "lucide-react";
export function FeedbackForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [category, setCategory] = useState("idea");
  const [message, setMessage] = useState("");
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (message.trim().length < 5) {
      setError("Add a little more detail — at least 5 characters.");
      return;
    }
    setBusy(true);
    setError("");
    setSent(false);
    try {
      await request("/api/analytics/feedback", {
        category,
        message: message.trim(),
      });
      setSent(true);
      setMessage("");
      setCategory("idea");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="feedback-panel" aria-labelledby="feedback-heading">
      <div className="feedback-intro">
        <h2 id="feedback-heading">Help shape Mapple</h2>
        <p>Have an idea, or hit a problem? Tell us what would make Mapple work better for you.</p>
        <p className="feedback-privacy" id="feedback-privacy">
          Leave out passwords, API keys and private documents.
        </p>
      </div>
      <form className="feedback-form" onSubmit={send} aria-busy={busy}>
        <fieldset className="feedback-types" disabled={busy}>
          <legend>Feedback type</legend>
          <div>
            {["idea", "problem", "other"].map((value) => (
              <label key={value} className={category === value ? "selected" : ""}>
                <input
                  className="sr-only"
                  type="radio"
                  name="category"
                  value={value}
                  checked={category === value}
                  onChange={() => {
                    setCategory(value);
                    setSent(false);
                  }}
                />
                {value.charAt(0).toUpperCase() + value.slice(1)}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="feedback-message">
          Your feedback
          <textarea
            name="message"
            required
            minLength={5}
            maxLength={2000}
            rows={5}
            disabled={busy}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setSent(false);
              setError("");
            }}
            aria-describedby="feedback-privacy feedback-limit"
            placeholder={
              category === "problem"
                ? "What happened, and what did you expect?"
                : "What could we make better?"
            }
          />
        </label>
        <div className="feedback-actions">
          <span id="feedback-limit">{message.length.toLocaleString()} / 2,000</span>
          <button className="button primary" disabled={busy}>
            {busy ? "Sending…" : "Send feedback"}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
        {sent && (
          <p className="feedback-sent" role="status">
            <Check size={16} aria-hidden="true" />
            Your feedback was saved. Thank you.
          </p>
        )}
        {error && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
