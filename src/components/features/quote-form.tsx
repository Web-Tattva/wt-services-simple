"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useController, useForm, useWatch, type Control, type FieldPath } from "react-hook-form";

import { CheckboxField, SelectField, TextareaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import {
  calculateEstimate,
  defaultEstimateInput,
  estimateFromQuery,
  formatMoney,
  rateFor,
} from "@/lib/estimate";
import { submitForm } from "@/lib/forms";
import { quoteFormSchema, type QuoteFormInput, type QuoteFormValues, type Rates, type UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

type QuoteFormProps = {
  rates: Rates;
  services: Option[];
  areas: Option[];
  copy: {
    form: UiStrings["form"];
    quote: UiStrings["quote"];
    estimate: UiStrings["estimate"];
  };
  aside: { title: string; note: string };
  privacy: { label: string; href: string | null };
  /** site.json forms.endpoint (empty = mock response). */
  endpoint: string;
};

/** Fields validated before leaving each step. */
const STEP_FIELDS: FieldPath<QuoteFormInput>[][] = [
  ["service", "quantity", "urgency", "property", "addOns"],
  ["area", "address", "date", "timeSlot"],
  ["name", "phone", "email", "notes", "consent"],
  [],
];

function todayIso(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/**
 * Multi-step "Get a quote" form: Job -> Location -> Contact -> Review.
 * react-hook-form + zod (quoteFormSchema), validated one step at a time.
 * The live estimate uses the same maths as the calculator (src/lib/estimate.ts), and a
 * calculator result is carried in through the URL (?service=&qty=&urgency=...).
 * Submitting returns a mock reference from src/lib/forms.ts: no backend.
 */
export function QuoteForm({ rates, services, areas, copy, aside, privacy, endpoint }: QuoteFormProps) {
  const { form: f, quote: q, estimate: e } = copy;
  const defaults = useMemo<QuoteFormInput>(() => {
    const est = defaultEstimateInput(rates);
    return {
      ...est,
      area: "",
      address: "",
      date: "",
      timeSlot: "",
      name: "",
      phone: "",
      email: "",
      notes: "",
      consent: false,
      company: "",
    };
  }, [rates]);

  const form = useForm<QuoteFormInput, unknown, QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: defaults,
    mode: "onTouched",
  });
  const { control, handleSubmit, trigger, reset, register, setValue, formState } = form;
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<{ reference: string; name: string } | null>(null);
  const [error, setError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Carry a calculator selection (and ?area=) in from the URL.
  useEffect(() => {
    const fromQuery = estimateFromQuery(rates, window.location.search);
    for (const [key, value] of Object.entries(fromQuery)) {
      setValue(key as keyof typeof fromQuery, value as never);
    }
    const area = new URLSearchParams(window.location.search).get("area");
    if (area && areas.some((a) => a.value === area)) setValue("area", area);
  }, [rates, areas, setValue]);

  // Move focus to the step heading on step change (not on first render).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, result]);

  const values = useWatch({ control });
  const estimate = calculateEstimate(rates, {
    service: values.service ?? "",
    quantity: values.quantity ?? 1,
    urgency: values.urgency ?? "",
    property: values.property ?? "",
    addOns: (values.addOns ?? []).filter((a): a is string => typeof a === "string"),
  });
  const rate = rateFor(rates, values.service ?? "");
  const errors = f.errors;
  const total = q.steps.length;

  async function next() {
    if (await trigger(STEP_FIELDS[step], { shouldFocus: true })) setStep((s) => Math.min(s + 1, total - 1));
  }

  async function onSubmit(data: QuoteFormValues) {
    setError(false);
    const res = await submitForm({ kind: "quote", input: data }, endpoint);
    if (res.ok) {
      setResult({ reference: res.reference, name: data.name });
    } else {
      setError(true);
    }
  }

  const estimateText = estimate ? `${formatMoney(estimate.low, rates)} – ${formatMoney(estimate.high, rates)}` : "—";

  if (result) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-8 text-center shadow-sm">
        <CircleCheck className="size-12 text-success" aria-hidden="true" />
        <h2 ref={headingRef} tabIndex={-1} className="font-heading text-2xl font-bold outline-none">
          {q.successTitle}
        </h2>
        <p className="max-w-md text-muted-foreground">{fill(q.successMessage, result)}</p>
        <p className="rounded-lg bg-accent px-4 py-2 font-mono text-lg font-semibold text-accent-foreground">
          {q.referenceLabel}: {result.reference}
        </p>
        <Button
          variant="outline"
          className="h-11"
          onClick={() => {
            reset(defaults);
            setResult(null);
            setStep(0);
          }}
        >
          {q.startOver}
        </Button>
      </div>
    );
  }

  const label = (key: string, options: Option[]) => options.find((o) => o.value === key)?.label ?? key;
  const reviewRows: [string, string, number][] = [
    [f.labels.service, label(values.service ?? "", services), 0],
    [e.quantity, `${values.quantity ?? 1} ${values.quantity === 1 ? (rate?.unit ?? "") : (rate?.unitPlural ?? "")}`, 0],
    [e.urgency, rates.urgency.find((u) => u.id === values.urgency)?.label ?? "", 0],
    [e.property, rates.property.find((p) => p.id === values.property)?.label ?? "", 0],
    [e.addOns, rates.addOns.filter((a) => values.addOns?.includes(a.id)).map((a) => a.label).join(", ") || "—", 0],
    [q.labels.area, label(values.area ?? "", areas), 1],
    [q.labels.address, values.address ?? "", 1],
    [q.labels.date, values.date ?? "", 1],
    [q.labels.timeSlot, values.timeSlot ?? "", 1],
    [f.labels.name, values.name ?? "", 2],
    [f.labels.phone, values.phone ?? "", 2],
    [f.labels.email, values.email || "—", 2],
    [q.labels.notes, values.notes || "—", 2],
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
      <div>
        <ol className="mb-6 grid grid-cols-4 gap-2" aria-label={fill(q.stepOf, { current: step + 1, total })}>
          {q.steps.map((name, i) => (
            <li key={name} aria-current={i === step ? "step" : undefined} className="flex flex-col gap-2">
              <span className={cn("h-1.5 rounded-full transition-colors duration-300", i <= step ? "bg-primary" : "bg-muted")} />
              <span className={cn("text-xs font-medium sm:text-sm", i === step ? "text-foreground" : "text-muted-foreground")}>
                {name}
              </span>
            </li>
          ))}
        </ol>

        <form
          onSubmit={(ev) => {
            // Enter in a field on steps 1-3 moves on instead of submitting.
            if (step < total - 1) {
              ev.preventDefault();
              void next();
              return;
            }
            void handleSubmit(onSubmit)(ev);
          }}
          noValidate
          className="relative grid gap-6"
        >
          <div>
            <p className="text-sm text-muted-foreground">{fill(q.stepOf, { current: step + 1, total })}</p>
            <h2 ref={headingRef} tabIndex={-1} className="font-heading text-2xl font-bold outline-none">
              {step === total - 1 ? q.reviewTitle : q.steps[step]}
            </h2>
          </div>

          {step === 0 ? (
            <div className="grid gap-6">
              <SelectField control={control} name="service" label={f.labels.service} options={services} errorMessages={errors} />
              {rate ? <QuantityField control={control} label={e.quantity} unit={values.quantity === 1 ? rate.unit : rate.unitPlural} min={rate.minQty} max={rate.maxQty} decrease={e.decrease} increase={e.increase} /> : null}
              <RadioCards control={control} name="urgency" legend={e.urgency} options={rates.urgency.map((u) => ({ value: u.id, label: u.label, hint: u.note }))} errorMessages={errors} revalidate={trigger} />
              <RadioCards control={control} name="property" legend={e.property} options={rates.property.map((p) => ({ value: p.id, label: p.label }))} errorMessages={errors} revalidate={trigger} />
              {rates.addOns.length ? (
                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-medium">{e.addOns}</legend>
                  {rates.addOns.map((a) => (
                    <label key={a.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 has-[:checked]:border-primary has-[:checked]:bg-accent">
                      <input type="checkbox" value={a.id} className="size-5 accent-primary" {...register("addOns")} />
                      <span className="flex-1 text-sm">{a.label}</span>
                      <span className="text-sm text-muted-foreground">+{formatMoney(a.price, rates)}</span>
                    </label>
                  ))}
                </fieldset>
              ) : null}
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-6">
              <SelectField control={control} name="area" label={q.labels.area} options={areas} emptyLabel={q.selectArea} errorMessages={errors} />
              <TextareaField control={control} name="address" label={q.labels.address} placeholder={q.placeholders.address} rows={2} errorMessages={errors} />
              <TextField control={control} name="date" type="date" label={q.labels.date} min={todayIso()} errorMessages={errors} />
              <RadioCards control={control} name="timeSlot" legend={q.labels.timeSlot} options={q.timeSlots.map((t) => ({ value: t, label: t }))} errorMessages={errors} columns={2} revalidate={trigger} />
            </div>
          ) : null}

          {step === 2 ? (
            <div className="grid gap-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <TextField control={control} name="name" label={f.labels.name} placeholder={f.placeholders.name} autoComplete="name" errorMessages={errors} />
                <TextField control={control} name="phone" type="tel" inputMode="tel" label={f.labels.phone} placeholder={f.placeholders.phone} autoComplete="tel" errorMessages={errors} />
              </div>
              <TextField control={control} name="email" type="email" inputMode="email" label={f.labels.email} optionalLabel={f.optional} placeholder={f.placeholders.email} autoComplete="email" errorMessages={errors} />
              <TextareaField control={control} name="notes" label={q.labels.notes} optionalLabel={f.optional} placeholder={q.placeholders.notes} rows={3} errorMessages={errors} />
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <input type="text" tabIndex={-1} autoComplete="off" {...register("company")} />
              </div>
              <CheckboxField
                control={control}
                name="consent"
                errorMessages={errors}
                label={
                  <span>
                    {f.labels.consent}
                    {privacy.href ? (
                      <>
                        {" "}
                        <Link href={privacy.href} className="font-medium underline underline-offset-4">
                          {privacy.label}
                        </Link>
                      </>
                    ) : null}
                  </span>
                }
              />
            </div>
          ) : null}

          {step === 3 ? (
            <div className="grid gap-4">
              {[0, 1, 2].map((group) => (
                <div key={group} className="rounded-xl border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-semibold">{q.steps[group]}</h3>
                    <Button type="button" variant="ghost" size="sm" className="h-10" onClick={() => setStep(group)}>
                      {q.edit}
                    </Button>
                  </div>
                  <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[10rem_1fr]">
                    {reviewRows
                      .filter(([, , g]) => g === group)
                      .map(([k, v]) => (
                        <div key={k} className="contents">
                          <dt className="text-muted-foreground">{k}</dt>
                          <dd className="mb-2 break-words sm:mb-0">{v}</dd>
                        </div>
                      ))}
                  </dl>
                </div>
              ))}
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">
              {f.errorMessage}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {step > 0 ? (
              <Button type="button" variant="outline" size="lg" className="h-12" onClick={() => setStep((s) => s - 1)}>
                {q.back}
              </Button>
            ) : null}
            {/* Distinct keys: React must not reuse the "Continue" button as the submit
                button, or the click that opens the review step would also submit. */}
            {step < total - 1 ? (
              <Button key="next" type="button" size="lg" className="h-12 flex-1 sm:flex-none" onClick={next}>
                {q.next}
              </Button>
            ) : (
              <Button key="submit" type="submit" size="lg" className="h-12 flex-1 sm:flex-none" disabled={formState.isSubmitting}>
                {formState.isSubmitting ? q.submitting : q.submit}
              </Button>
            )}
          </div>
        </form>
      </div>

      <aside className="order-first h-fit rounded-2xl border bg-accent p-5 lg:sticky lg:top-[calc(var(--wt-header)+1.5rem)] lg:order-none" aria-live="polite">
        <p className="text-sm font-medium text-accent-foreground">{aside.title}</p>
        <p className="font-heading text-2xl font-extrabold text-primary">{estimateText}</p>
        <p className="mt-1 text-sm text-accent-foreground">
          {label(values.service ?? "", services)}
          {rate ? ` · ${values.quantity ?? 1} ${values.quantity === 1 ? rate.unit : rate.unitPlural}` : ""}
        </p>
        <p className="mt-3 text-xs text-muted-foreground">{aside.note}</p>
      </aside>
    </div>
  );
}

function QuantityField({
  control,
  label,
  unit,
  min,
  max,
  decrease,
  increase,
}: {
  control: Control<QuoteFormInput>;
  label: string;
  unit: string;
  min: number;
  max: number;
  decrease: string;
  increase: string;
}) {
  const { field } = useController({ control, name: "quantity" });
  const value = Number(field.value) || min;
  const set = (n: number) => field.onChange(Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : min);
  return (
    <div className="grid gap-2">
      <label htmlFor="quote-qty" className="text-sm font-medium">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <div className="flex h-11 items-center rounded-md border border-input">
          <button type="button" aria-label={decrease} onClick={() => set(value - 1)} disabled={value <= min} className="flex size-11 items-center justify-center hover:bg-accent disabled:opacity-40">
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <input
            id="quote-qty"
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={value}
            onChange={(ev) => set(Number(ev.target.value))}
            onBlur={field.onBlur}
            className="h-full w-14 [appearance:textfield] border-x border-input bg-transparent text-center font-semibold outline-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button type="button" aria-label={increase} onClick={() => set(value + 1)} disabled={value >= max} className="flex size-11 items-center justify-center hover:bg-accent disabled:opacity-40">
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
        <span className="text-sm text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}

function RadioCards({
  control,
  name,
  legend,
  options,
  errorMessages,
  columns = 3,
  revalidate,
}: {
  control: Control<QuoteFormInput>;
  name: "urgency" | "property" | "timeSlot";
  legend: string;
  options: { value: string; label: string; hint?: string }[];
  errorMessages: Record<string, string>;
  columns?: 2 | 3;
  /** Re-run validation after a change, so a "required" error clears at once. */
  revalidate: (name: "urgency" | "property" | "timeSlot") => Promise<boolean>;
}) {
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message ? (errorMessages[fieldState.error.message] ?? fieldState.error.message) : undefined;
  return (
    <fieldset className="grid gap-2" aria-invalid={error ? true : undefined}>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className={cn("grid gap-2", columns === 3 ? "sm:grid-cols-3" : "grid-cols-2")}>
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-12 cursor-pointer flex-col justify-center rounded-lg border px-4 py-2 transition-colors has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name={field.name}
                value={o.value}
                checked={field.value === o.value}
                onChange={() => {
                  field.onChange(o.value);
                  if (fieldState.invalid) void revalidate(name);
                }}
                onBlur={field.onBlur}
                className="size-4 accent-primary"
              />
              <span className="text-sm font-medium">{o.label}</span>
            </span>
            {o.hint ? <span className="mt-1 pl-6 text-xs text-muted-foreground">{o.hint}</span> : null}
          </label>
        ))}
      </div>
      {error ? (
        <p className="text-sm font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
