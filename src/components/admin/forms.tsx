"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Camera, Eye, EyeOff, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { act, changeMyPassword, login, type FormState } from "@/app/admin/actions";
import { useAdmin, useT } from "@/components/admin/i18n";
import { adminButton, input, label } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const empty: FormState = {};
const FormContext = createContext<{ errors: Record<string, string>; busy: boolean }>({ errors: {}, busy: false });
const never = () => () => {};
/** False until the page's code has loaded on the phone. */
const useLoaded = () => useSyncExternalStore(never, () => true, () => false);
const newKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

type FormProps = { children: ReactNode; className?: string; action: (state: FormState, data: FormData) => Promise<FormState>; prepare?: (data: FormData) => void; onDone?: (state: FormState) => void };

/** What every form here shares: errors by field, a busy button, a short message, and no lost typing. */
function BaseForm({ children, className, action, prepare, onDone }: FormProps) {
  const t = useT();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const key = useRef("");
  const [state, run, busy] = useActionState(async (earlier: FormState, data: FormData) => {
    const result = await action(earlier, data);
    // Said here and not in the effect below: the new page may replace this form as soon as it's done.
    if (result.ok) {
      if (result.message) (result.pending ? toast.info : toast.success)(result.message);
      if (result.href) router.push(result.href);
    }
    return result;
  }, empty);
  const handled = useRef<FormState>(empty);

  useEffect(() => {
    if (state === handled.current) return;
    handled.current = state;
    if (!state.ok) {
      // Take the person to the field that needs fixing.
      const first = Object.keys(state.errors ?? {})[0];
      const field = first && form.current?.querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]:not([type=hidden])`);
      if (field) field.focus();
      return;
    }
    key.current = "";
    onDone?.(state);
    if (state.href) return;
    form.current?.reset();
    const details = form.current?.closest("details");
    if (details) details.open = false;
  }, [state, onDone]);

  return (
    <form
      ref={form}
      className={className ?? "space-y-4"}
      noValidate
      // Never put what was typed in the address, even if the form is sent before the page has finished loading.
      method="post"
      onSubmit={(event) => {
        // Sent by hand, because React empties a form after its action runs, even when there was a mistake in it.
        event.preventDefault();
        if (busy) return;
        const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
        key.current ||= newKey();
        data.set("key", key.current);
        prepare?.(data);
        startTransition(() => run(data));
      }}
    >
      <FormContext value={{ errors: state.errors ?? {}, busy }}>
        {children}
        {(state.message || state.problems) && (!state.ok || state.problems?.length) ? (
          <div role={state.ok ? "status" : "alert"} className={cn("rounded-xl px-4 py-3 text-[0.9375rem]", state.ok ? "bg-warn-soft text-gold-ink" : "bg-danger-soft text-danger")}>
            <p className="font-medium">{state.message ?? t("Something went wrong and nothing was saved. Please try again.")}</p>
            {state.problems?.map((p) => <p key={p}>{p}</p>)}
          </div>
        ) : null}
      </FormContext>
    </form>
  );
}

/** A form for one operation (see lib/admin/ops). `values` are sent along unseen. */
export function ActionForm({ op, values, ...rest }: Omit<FormProps, "action"> & { op: string; values?: Record<string, string | number | null | undefined> }) {
  const { biz } = useAdmin();
  return (
    <BaseForm {...rest} action={act}>
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="biz" value={biz} />
      {Object.entries(values ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value ?? ""} />
      ))}
      {rest.children}
    </BaseForm>
  );
}

export function Submit({ children, variant = "primary", className, size, name, value }: { children: ReactNode; variant?: "primary" | "secondary" | "danger"; className?: string; size?: "sm" | "md"; name?: string; value?: string }) {
  const { busy } = useContext(FormContext);
  const loaded = useLoaded();
  return (
    <button type="submit" name={name} value={value} disabled={busy || !loaded} className={adminButton({ variant, size, className: cn("w-full sm:w-auto", !loaded && "disabled:opacity-100", className) })}>
      {busy && <Loader2 className="size-5 animate-spin" />}
      {children}
    </button>
  );
}

type FieldProps = { name: string; label: string; hint?: ReactNode; className?: string };

function Wrap({ name, id, label: text, hint, className, children }: FieldProps & { id: string; children: ReactNode }) {
  const error = useContext(FormContext).errors[name];
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      {children}
      {error ? <p id={`${id}-note`} className="mt-1 text-[0.875rem] text-danger">{error}</p> : hint ? <p id={`${id}-note`} className="mt-1 text-[0.875rem] text-fg-2">{hint}</p> : null}
    </div>
  );
}

export function Field({ name, label: text, hint, className, ...rest }: FieldProps & Omit<ComponentProps<"input">, "name" | "className">) {
  const id = useId();
  const invalid = Boolean(useContext(FormContext).errors[name]);
  return (
    <Wrap {...{ name, id, label: text, hint, className }}>
      <input id={id} name={name} aria-invalid={invalid} aria-describedby={`${id}-note`} className={input} {...rest} />
    </Wrap>
  );
}

/** A rupee amount. */
export const Money = (props: ComponentProps<typeof Field>) => <Field inputMode="decimal" autoComplete="off" placeholder="0" {...props} label={`${props.label} (₹)`} />;

/** A whole number of things. */
export const Count = (props: ComponentProps<typeof Field>) => <Field type="number" inputMode="numeric" min={0} step={1} autoComplete="off" {...props} />;

export function TextArea({ name, label: text, hint, className, ...rest }: FieldProps & Omit<ComponentProps<"textarea">, "name" | "className">) {
  const id = useId();
  return (
    <Wrap {...{ name, id, label: text, hint, className }}>
      <textarea id={id} name={name} rows={2} className={input} {...rest} />
    </Wrap>
  );
}

export function Choose({ name, label: text, hint, className, options, ...rest }: FieldProps & Omit<ComponentProps<"select">, "name" | "className"> & { options: { value: string; label: string }[] }) {
  const id = useId();
  return (
    <Wrap {...{ name, id, label: text, hint, className }}>
      <select id={id} name={name} className={input} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Wrap>
  );
}

/** A list to pick from, whose last choice opens a box for typing a new one. */
export function ChooseOrAdd({ name, label: text, options, defaultValue = "", add }: { name: string; label: string; options: { value: string; label: string }[]; defaultValue?: string; add: string }) {
  const t = useT();
  const id = useId();
  const [adding, setAdding] = useState(false);
  return (
    <Wrap name={name} id={id} label={text}>
      <select id={id} name={adding ? undefined : name} defaultValue={defaultValue} onChange={(e) => setAdding(e.target.value === "+")} className={input}>
        <option value="">{t("Not set")}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        <option value="+">+ {add}</option>
      </select>
      {adding && <input name={name} aria-label={add} placeholder={add} maxLength={80} autoFocus autoComplete="off" className={cn(input, "mt-2")} />}
    </Wrap>
  );
}

/** A few choices as big buttons, for one-tap answers. */
export function Pick({ name, label: text, options, defaultValue, onChange, className }: { name: string; label?: string; options: { value: string; label: string }[]; defaultValue?: string; onChange?: (value: string) => void; className?: string }) {
  const error = useContext(FormContext).errors[name];
  return (
    <fieldset className={cn("min-w-0", className)}>
      {text && <legend className={label}>{text}</legend>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-edge/60 bg-surface px-3 text-center font-medium text-fg has-checked:border-brand has-checked:bg-brand-soft has-checked:text-brand has-focus-visible:outline-2 has-focus-visible:outline-brand">
            <input type="radio" name={name} value={o.value} defaultChecked={o.value === defaultValue} onChange={() => onChange?.(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
      {error && <p className="mt-1 text-[0.875rem] text-danger">{error}</p>}
    </fieldset>
  );
}

export function PayMethod({ name = "method" }: { name?: string }) {
  const t = useT();
  return <Pick name={name} label={t("Paid by")} defaultValue="cash" options={[{ value: "cash", label: t("Cash") }, { value: "upi", label: t("UPI") }, { value: "bank", label: t("Bank transfer") }]} />;
}

export function Tick({ name, label: text, hint, defaultChecked, value = "1" }: { name: string; label: string; hint?: string; defaultChecked?: boolean; value?: string }) {
  const error = useContext(FormContext).errors[name];
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="size-6 shrink-0 accent-brand" />
      <span>
        <span className="block text-fg">{text}</span>
        {(error || hint) && <span className={cn("block text-[0.875rem]", error ? "text-danger" : "text-fg-2")}>{error || hint}</span>}
      </span>
    </label>
  );
}

/** Why a change is being made: kept with it in the history. */
export function Reason({ optional }: { optional?: boolean }) {
  const t = useT();
  return <TextArea name="reason" label={optional ? t("Reason (optional)") : t("Reason")} placeholder={t("Why is this needed?")} />;
}

export function Password({ name, label: text, hint, autoComplete }: FieldProps & { autoComplete: string }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Field name={name} label={text} hint={hint} type={shown ? "text" : "password"} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} required />
      <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? t("Hide password") : t("Show password")} className="absolute top-0 right-0 flex size-8 items-center justify-center text-fg-2">
        {shown ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  );
}

export function LoginForm({ next, first }: { next?: string; first: boolean }) {
  const t = useT();
  return (
    <BaseForm action={login}>
      <input type="hidden" name="next" value={next ?? ""} />
      <Field name="username" label={t("Username")} defaultValue={first ? "admin" : ""} autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      <Password name="password" label={t("Password")} autoComplete="current-password" />
      <Submit className="sm:w-full">{t("Sign in")}</Submit>
    </BaseForm>
  );
}

export function MyPasswordForm() {
  const t = useT();
  return (
    <BaseForm action={changeMyPassword}>
      <Password name="current" label={t("Password now")} autoComplete="current-password" />
      <Password name="password" label={t("New password")} hint={t("Use at least 8 characters")} autoComplete="new-password" />
      <Submit>{t("Change password")}</Submit>
    </BaseForm>
  );
}

/* ------------------------------------------------------------------ */
/*  Photos                                                             */
/* ------------------------------------------------------------------ */

/**
 * Shrinks a phone photo (often 5–12 MB) to a sharp JPEG of at most 1600 px,
 * so it uploads quickly on mobile data. Falls back to the original file if
 * the browser can't read it. Logos keep their transparency as PNG.
 */
async function shrinkPhoto(file: File, max: number, png: boolean): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    if (!png) {
      ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const type = png ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
    return blob ? new File([blob], `photo.${png ? "png" : "jpg"}`, { type }) : file;
  } catch {
    return file;
  }
}

/** Choose or take a photo. Put the returned `prepare` on the form that holds it. */
export function usePhoto(currentUrl?: string | null, { logo = false } = {}) {
  const t = useT();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState(false);

  // Free the preview's memory when it's replaced or the form goes away.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function pick(chosen: File) {
    setBusy(true);
    const small = await shrinkPhoto(chosen, logo ? 600 : 1600, logo);
    setFile(small);
    setPreview(URL.createObjectURL(small));
    setRemoved(false);
    setBusy(false);
  }

  const shown = preview ?? (removed ? null : currentUrl);
  const field = (
    <div>
      <p className={label}>{logo ? t("Logo") : t("Photo")}</p>
      <div className="flex items-center gap-4">
        <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-hair bg-tint">
          {shown ? (
            // Local previews and private photos can't go through the image optimiser.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="" className={cn("h-full w-full", logo ? "object-contain p-1" : "object-cover")} />
          ) : (
            <Camera className="size-8 text-edge" strokeWidth={1.5} aria-hidden />
          )}
          {busy && <Loader2 className="absolute size-6 animate-spin" />}
        </span>
        <div className="flex flex-wrap gap-2">
          <label className={adminButton({ variant: "secondary", size: "sm" })}>
            <Camera className="size-5" /> {shown ? t("Change") : t("Add photo")}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const chosen = e.target.files?.[0];
                if (chosen) void pick(chosen);
                e.target.value = "";
              }}
            />
          </label>
          {shown && (
            <button type="button" onClick={() => { setFile(null); setPreview(null); setRemoved(true); }} className={adminButton({ variant: "ghost", size: "sm" })}>
              <Trash2 className="size-5" /> {t("Remove")}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // The file input itself isn't submitted; the resized photo is added here.
  const prepare = (data: FormData) => {
    if (file) data.set("photo", file);
    else if (removed) data.set("photo", "remove");
  };
  return { field, prepare };
}

/** A form with a photo in it. */
export function PhotoForm({ photoUrl, logo, withPhoto = true, children, ...rest }: ComponentProps<typeof ActionForm> & { photoUrl?: string | null; logo?: boolean; withPhoto?: boolean }) {
  const { field, prepare } = usePhoto(photoUrl, { logo });
  return (
    <ActionForm {...rest} prepare={withPhoto ? prepare : undefined}>
      {withPhoto && field}
      {children}
    </ActionForm>
  );
}
