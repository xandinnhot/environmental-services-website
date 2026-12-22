"use client";
import {
  startTransition,
  useActionState,
  useState,
  type ReactNode,
} from "react";
import { uploadImage } from "@/lib/admin-actions";
type Row = Record<string, unknown>;
export type Result = { message: string; ok?: boolean };
export type AdminAction = (state: Result, form: FormData) => Promise<Result>;
export function value(row: Row, key: string) {
  const v = row[key];
  return typeof v === "string" || typeof v === "number" ? String(v) : "";
}
export function ActionForm({
  action,
  label,
  children,
  confirm = false,
  compact = false,
}: {
  action: AdminAction;
  label: string;
  children?: ReactNode;
  confirm?: boolean;
  compact?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, { message: "" });
  if (state.ok && confirm)
    return (
      <p className="notice" role="status">
        {state.message}
      </p>
    );
  return (
    <form
      className={compact ? "admin-compact" : "form"}
      action={dispatch}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {state.message && (
        <p role={state.ok ? "status" : "alert"} className="notice">
          {state.message}
        </p>
      )}
      {children}
      {confirm && (
        <label className="check">
          <input type="checkbox" name="confirm" required /> Confirmo a exclusão
          deste registro.
        </label>
      )}
      <button
        disabled={pending}
        className={"button " + (confirm ? "button-outline" : "button-dark")}
      >
        {pending ? "Salvando…" : label}
      </button>
    </form>
  );
}
export function Field({
  row,
  name,
  label,
  required = false,
  type = "text",
  max,
  min,
  area = false,
}: {
  row: Row;
  name: string;
  label: string;
  required?: boolean;
  type?: string;
  max?: number;
  min?: number;
  area?: boolean;
}) {
  const fieldValue = Array.isArray(row[name])
    ? (row[name] as string[]).join("\n")
    : value(row, name);
  return (
    <label className="field">
      {label}
      {area ? (
        <textarea
          name={name}
          defaultValue={fieldValue}
          required={required}
          maxLength={max}
        />
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={fieldValue}
          required={required}
          maxLength={type === "number" ? undefined : max}
          max={type === "number" ? max : undefined}
          min={min}
        />
      )}
    </label>
  );
}
export function Options({
  name,
  label,
  options,
  selected = "",
  required = false,
}: {
  name: string;
  label: string;
  options: [string, string][];
  selected?: string;
  required?: boolean;
}) {
  return (
    <label className="field">
      {label}
      <select name={name} defaultValue={selected} required={required}>
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
export function ImageUploader({
  onUpload,
  label = "Enviar arquivo de imagem",
}: {
  onUpload: (url: string) => void;
  label?: string;
}) {
  const [message, setMessage] = useState(""),
    [pending, setPending] = useState(false);
  return (
    <label className="field">
      {label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={pending}
        onChange={async (event) => {
          const input = event.currentTarget,
            file = input.files?.[0];
          if (!file) return;
          const form = new FormData();
          form.set("image", file);
          setPending(true);
          setMessage("");
          try {
            const result = await uploadImage(form);
            setMessage(result.message);
            if (result.url) onUpload(result.url);
          } catch {
            setMessage("Falha no envio da imagem.");
          } finally {
            setPending(false);
            input.value = "";
          }
        }}
      />
      {(pending || message) && (
        <span role="status">
          {pending ? "Enviando e otimizando…" : message}
        </span>
      )}
    </label>
  );
}
export function MediaField({
  name,
  label,
  initial = "",
  required = false,
}: {
  name: string;
  label: string;
  initial?: string;
  required?: boolean;
}) {
  const [url, setUrl] = useState(initial);
  return (
    <div className="form">
      <label className="field">
        {label}
        <input
          name={name}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          required={required}
          maxLength={1000}
        />
      </label>
      <ImageUploader onUpload={setUrl} />
    </div>
  );
}
