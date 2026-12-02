"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";

export type FieldErrors = Record<string, string>;

type MutationResponse = { id?: string; error?: string; fields?: FieldErrors };

export function MutationForm({
  endpoint, method = "POST", children, submitLabel, onSuccess, prepare, confirm, className, reset,
}: {
  endpoint: string;
  method?: "POST" | "PATCH" | "DELETE";
  children?: (fields: FieldErrors) => ReactNode;
  submitLabel: string;
  onSuccess: (result: MutationResponse) => void;
  prepare?: (values: FormData) => unknown;
  confirm?: string;
  className?: string;
  reset?: boolean;
}) {
  const locked = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<FieldErrors>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current || (confirm && !window.confirm(confirm))) return;
    const form = event.currentTarget;
    locked.current = true;
    setPending(true);
    setError("");
    setFields({});
    try {
      const values = new FormData(form);
      const response = await fetch(endpoint, {
        method,
        ...(method !== "DELETE" && {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(prepare ? prepare(values) : Object.fromEntries(values)),
        }),
      });
      const result: MutationResponse = response.status === 204 ? {} : await response.json();
      if (!response.ok) {
        setError(result.error || "Не удалось сохранить изменения.");
        setFields(result.fields ?? {});
        return;
      }
      if (reset) form.reset();
      onSuccess(result);
    } catch {
      setError("Не удалось связаться с сервером. Повторите попытку.");
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className={className} aria-busy={pending}>
      {children?.(fields)}
      {error && <p role="alert" className="form-error">{error}</p>}
      <button className={method === "DELETE" ? "button danger" : "button"} disabled={pending} type="submit">
        {pending ? "Обработка…" : submitLabel}
      </button>
    </form>
  );
}
