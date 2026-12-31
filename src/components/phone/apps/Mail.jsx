import { useState } from "react";
import emailjs from "@emailjs/browser";
import { ArrowUp } from "lucide-react";

const PUBLIC_KEY = import.meta.env.VITE_EMAIL_PUBLIC_KEY;
const SERVICE_ID = import.meta.env.VITE_EMAIL_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAIL_TEMPLATE_ID;
const ADDRESS = "andrewbauer361@gmail.com";

// Sends through the same EmailJS template as the desktop's apps/Email.jsx
const Mail = () => {
  const [draft, setDraft] = useState({ from: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("draft"); // draft, sending, sent, failed

  const edit = (field) => (e) => {
    setDraft({ ...draft, [field]: e.target.value });
    setErrors({ ...errors, [field]: undefined });
    if (status === "failed") setStatus("draft");
  };

  const send = async (e) => {
    e.preventDefault();
    const found = {};
    if (!draft.from.trim()) found.from = "Name must not be empty!";
    if (!draft.message.trim()) found.message = "Message must not be empty!";
    setErrors(found);
    if (found.from || found.message) return;

    setStatus("sending");
    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, draft, {
        publicKey: PUBLIC_KEY,
      });
      setStatus("sent");
    } catch (error) {
      console.error("Error sending email:", error);
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div className="ph-notice" role="status">
        <h2>Sent!</h2>
        <p>Your message is on its way to Andrew.</p>
        <button
          type="button"
          className="ph-text-button"
          onClick={() => {
            setDraft({ from: draft.from, subject: "", message: "" });
            setStatus("draft");
          }}
        >
          Write another
        </button>
      </div>
    );
  }

  const mailto = `mailto:${ADDRESS}?subject=${encodeURIComponent(
    draft.subject
  )}&body=${encodeURIComponent(draft.message)}`;

  return (
    <form className="ph-mail" onSubmit={send} noValidate>
      <header>
        <h2>{draft.subject.trim() || "New Message"}</h2>
        <button
          type="submit"
          className="ph-send"
          aria-label={status === "sending" ? "Sending" : "Send"}
          disabled={status === "sending"}
        >
          <ArrowUp aria-hidden="true" />
        </button>
      </header>
      {status === "failed" && (
        <p className="ph-mail-error" role="alert">
          That didn&apos;t send. Try again, or{" "}
          <a href={mailto}>use your own mail app</a>.
        </p>
      )}
      <div className="ph-field">
        <span>To:</span>
        <span className="ph-address">{ADDRESS}</span>
      </div>
      <label className="ph-field">
        <span>From:</span>
        <input
          type="text"
          value={draft.from}
          onChange={edit("from")}
          placeholder="Your Name or Email"
          autoComplete="email"
          autoCapitalize="words"
          aria-invalid={Boolean(errors.from)}
        />
      </label>
      {errors.from && <p className="ph-field-error" role="alert">{errors.from}</p>}
      <label className="ph-field">
        <span>Subject:</span>
        <input type="text" value={draft.subject} onChange={edit("subject")} />
      </label>
      {errors.message && (
        <p className="ph-field-error" role="alert">{errors.message}</p>
      )}
      <textarea
        value={draft.message}
        onChange={edit("message")}
        placeholder="Yes this actually sends an email to me :))"
        aria-label="Message"
        aria-invalid={Boolean(errors.message)}
      />
    </form>
  );
};

export default Mail;
