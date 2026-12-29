"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AddBrandForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [placement, setPlacement] = useState<"top" | "more">("more");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, placement }),
      });
      const body = (await response.json().catch(() => null)) as
        | { error?: string; name?: string }
        | null;
      if (!response.ok) {
        setError(body?.error || "The brand could not be saved.");
        return;
      }
      setUrl("");
      setMessage(
        body?.name
          ? `${body.name} was added.`
          : "The brand was added.",
      );
      router.refresh();
    } catch {
      setError("The brand could not be saved.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="max-w-xl mx-auto mt-10 border border-gold/40 bg-brand-950 px-4 py-5 sm:px-6 sm:py-6"
    >
      <h3 className="font-heading text-sm sm:text-base font-bold tracking-wide uppercase text-gold mb-4 text-center">
        Add a brand
      </h3>
      <label className="block text-[11px] uppercase tracking-[0.14em] text-brand-400 mb-2">
        Website URL
        <input
          type="text"
          name="url"
          inputMode="url"
          autoComplete="url"
          required
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://example.com"
          className="mt-2 w-full border border-brand-700 bg-brand-950 px-3 py-2.5 text-sm text-brand-100 placeholder:text-brand-600 focus-visible:outline-none focus-visible:border-gold/60"
        />
      </label>

      <fieldset className="mt-4">
        <legend className="text-[11px] uppercase tracking-[0.14em] text-brand-400 mb-2">
          Placement
        </legend>
        <label className="flex items-center gap-2 text-sm text-brand-200 mb-2">
          <input
            type="radio"
            name="placement"
            value="top"
            checked={placement === "top"}
            onChange={() => setPlacement("top")}
          />
          Show at the top
        </label>
        <label className="flex items-center gap-2 text-sm text-brand-200">
          <input
            type="radio"
            name="placement"
            value="more"
            checked={placement === "more"}
            onChange={() => setPlacement("more")}
          />
          Show in more brands
        </label>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 w-full border border-brand-700 hover:border-gold/40 text-brand-300 hover:text-gold px-5 py-2.5 text-[11px] tracking-[0.12em] uppercase font-semibold transition-colors focus-visible:outline-none focus-visible:border-gold/60 focus-visible:text-gold disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add brand"}
      </button>

      {error ? (
        <p className="mt-3 text-sm text-red-300" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mt-3 text-sm text-brand-200" role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
