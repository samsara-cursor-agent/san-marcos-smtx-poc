"use client";

import { FormEvent, useMemo, useState, useTransition } from "react";
import {
  DEFAULT_LOCATION,
  REPORT_CATEGORIES,
  typeAllowsCustom,
} from "@/lib/categories";

type SubmitSuccess = {
  ok: true;
  ticketId: string;
  sample: boolean;
  message: string;
  watchpoint: {
    id: string;
    name: string | null;
    samsaraDashboardUrl: string;
    observationType: string;
    location: { latitude: number; longitude: number };
    status: string;
  };
};

type SubmitError = { error: string; detail?: string };

export function ReportForm() {
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [customType, setCustomType] = useState("");
  const [details, setDetails] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState(String(DEFAULT_LOCATION.latitude));
  const [longitude, setLongitude] = useState(String(DEFAULT_LOCATION.longitude));
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<SubmitSuccess | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const types = useMemo(() => {
    return REPORT_CATEGORIES.find((c) => c.label === category)?.types ?? [];
  }, [category]);

  const showCustomType = typeAllowsCustom(category, type);

  function onCategoryChange(value: string) {
    setCategory(value);
    setType("");
    setCustomType("");
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category,
            type,
            customType: showCustomType ? customType : undefined,
            details,
            address,
            latitude: Number(latitude),
            longitude: Number(longitude),
            fullName,
            phone,
            email,
            photoName,
            consent,
          }),
        });
        const data = (await response.json()) as SubmitSuccess | SubmitError;
        if (!response.ok || !("ok" in data)) {
          setError(("error" in data && data.error) || "Submission failed.");
          return;
        }
        setResult(data);
      } catch {
        setError("Network error — try again.");
      }
    });
  }

  if (result) {
    return (
      <section className="success-panel" aria-live="polite">
        <p className="eyebrow">Thank you</p>
        <h2>Your report was submitted</h2>
        <p className="lede">
          We received your request. Your ticket number is <strong>#{result.ticketId}</strong>.
          Staff will review it and follow up as needed.
        </p>
        <button
          type="button"
          className="submit"
          onClick={() => {
            setResult(null);
            setCategory("");
            setType("");
            setCustomType("");
            setDetails("");
            setAddress("");
            setFullName("");
            setPhone("");
            setEmail("");
            setPhotoName(null);
            setConsent(false);
            setError(null);
          }}
        >
          Submit another report
        </button>
      </section>
    );
  }

  return (
    <form className="report-form" onSubmit={onSubmit} noValidate>
      <p className="safety">
        If this issue poses an immediate threat to someone&apos;s safety please call 911.
      </p>

      <fieldset>
        <legend>Report details</legend>

        <label className="field">
          <span>
            Category<span className="req">*</span>
          </span>
          <select
            required
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            <option value="">- Please select -</option>
            {REPORT_CATEGORIES.map((c) => (
              <option key={c.label} value={c.label}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>
            Type<span className="req">*</span>
          </span>
          <select
            required
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setCustomType("");
            }}
            disabled={!category}
          >
            <option value="">- Please select -</option>
            {types.map((t) => (
              <option key={t.label} value={t.label}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        {showCustomType ? (
          <label className="field">
            <span>
              Describe the issue type<span className="req">*</span>
            </span>
            <input
              required
              type="text"
              maxLength={80}
              value={customType}
              onChange={(e) => setCustomType(e.target.value)}
              placeholder="e.g. Broken fence, flooded alley…"
            />
          </label>
        ) : null}

        <label className="field">
          <span>
            Details about the problem<span className="req">*</span>
          </span>
          <textarea
            required
            maxLength={1000}
            rows={5}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe what you see, lane direction, landmarks…"
          />
          <span className="counter">{details.length}/1000</span>
        </label>
      </fieldset>

      <fieldset>
        <legend>Would you like to add a photo?</legend>
        <p className="hint">
          Photographs are highly encouraged — they help staff investigate faster.
          Photos are logged with the report for this PoC (not uploaded to Samsara yet).
        </p>
        <label className="dropzone">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setPhotoName(file ? file.name : null);
            }}
          />
          <span>{photoName ? photoName : "Drop image here or select image"}</span>
        </label>
      </fieldset>

      <fieldset>
        <legend>
          Report location<span className="req">*</span>
        </legend>
        <p className="hint">
          Enter coordinates or keep the San Marcos default for a quick demo.
          Full map picking is out of scope for this PoC.
        </p>
        <label className="field">
          <span>Address</span>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Approximate street address"
          />
        </label>
        <div className="coord-row">
          <label className="field">
            <span>Lat</span>
            <input
              required
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Lon</span>
            <input
              required
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
            />
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Your information</legend>
        <p className="hint">
          A report may be closed if it lacks enough detail and no contact info for follow-up.
        </p>
        <label className="field">
          <span>Full name</span>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
          />
        </label>
        <label className="field">
          <span>Phone number</span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
      </fieldset>

      <label className="consent">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
        />
        <span>
          By submitting, you consent to this data collection and confirm you are at least 18.
          Submitted information (except where confidential by law) may be subject to open
          records requests.
        </span>
      </label>

      {error ? <p className="form-error" role="alert">{error}</p> : null}

      <button className="submit" type="submit" disabled={pending}>
        {pending ? "Submitting…" : "Submit report"}
      </button>
    </form>
  );
}
