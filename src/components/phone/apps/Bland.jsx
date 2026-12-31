import { useState } from "react";
import { Phone } from "lucide-react";
import blandVideo from "../../../videos/blanddots_test.mp4";

const formatNumber = (value) => {
  let digits = value.replace(/\D/g, "");
  // Contact autofill includes the country code
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)]
    .filter(Boolean)
    .join("-");
};

// Uses the same call endpoint as the desktop's apps/Bland.jsx
const Bland = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [status, setStatus] = useState({ type: "idle" });
  const isCalling = status.type === "calling";

  const call = async (e) => {
    e.preventDefault();
    if (phoneNumber.replace(/\D/g, "").length !== 10) {
      setStatus({
        type: "error",
        text: "Make sure you enter a correct phone number",
      });
      return;
    }
    setStatus({ type: "calling", text: "Calling..." });
    try {
      const response = await fetch("/api/bland-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error);
      setStatus({ type: "done", text: "Your call is on its way!" });
    } catch (error) {
      console.error("Error starting call:", error);
      setStatus({
        type: "error",
        text: "The call didn't go through. Try again in a minute.",
      });
    }
  };

  return (
    <div className="ph-bland">
      <h2>Want a Guided Tour?</h2>
      <p>Enter your phone number and wait for a call:</p>
      <form onSubmit={call} noValidate>
        <input
          type="tel"
          autoComplete="tel"
          value={phoneNumber}
          onChange={(e) => {
            setPhoneNumber(formatNumber(e.target.value));
            if (status.type === "error") setStatus({ type: "idle" });
          }}
          placeholder="650-555-1234"
          aria-label="Your phone number"
        />
        <button type="submit" disabled={isCalling}>
          <Phone aria-hidden="true" fill="currentColor" strokeWidth={0} />
          Call
        </button>
      </form>
      <p className={`ph-bland-status is-${status.type}`} role="status">
        {status.text}
      </p>
      <video src={blandVideo} autoPlay loop muted playsInline aria-hidden="true" />
    </div>
  );
};

export default Bland;
