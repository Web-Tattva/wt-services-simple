"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  calculateEstimate,
  clampQuantity,
  defaultEstimateInput,
  estimateToQuery,
  formatMoney,
  rateFor,
  type EstimateInput,
} from "@/lib/estimate";
import type { Rates, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

export type EstimateServiceOption = { slug: string; title: string };

type EstimateCalculatorProps = {
  rates: Rates;
  /** Services that have a rate, in display order. */
  services: EstimateServiceOption[];
  copy: UiStrings["estimate"];
  title: string;
  /** Pre-selected service slug (service detail and service-area pages). */
  initialService?: string;
  /** Hero variant: tighter spacing, extras collapsed. */
  compact?: boolean;
  /** Where "Book at this price" goes; the selection is appended as a query string. */
  quoteHref?: string;
  className?: string;
};

/**
 * Instant estimate calculator. Plain React state and native inputs only (no form
 * library), so it is cheap enough to render above the fold in the hero.
 * Prices come from data/rates.json via props; maths in src/lib/estimate.ts.
 */
export function EstimateCalculator({
  rates,
  services,
  copy,
  title,
  initialService,
  compact = false,
  quoteHref = "/quote",
  className,
}: EstimateCalculatorProps) {
  const id = useId();
  const [input, setInput] = useState<EstimateInput>(() => defaultEstimateInput(rates, initialService));
  const rate = rateFor(rates, input.service);
  const result = useMemo(() => calculateEstimate(rates, input), [rates, input]);
  const urgency = rates.urgency.find((u) => u.id === input.urgency);
  const update = (patch: Partial<EstimateInput>) => setInput((prev) => ({ ...prev, ...patch }));

  const setService = (service: string) => {
    const next = rateFor(rates, service);
    update({ service, quantity: next?.defaultQty ?? 1 });
  };
  const setQuantity = (quantity: number) => rate && update({ quantity: clampQuantity(rate, quantity) });
  const toggleAddOn = (addOn: string, on: boolean) =>
    update({ addOns: on ? [...input.addOns, addOn] : input.addOns.filter((a) => a !== addOn) });

  const fieldLabel = "text-sm font-medium";
  const select =
    "h-11 w-full rounded-md border border-input bg-background px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

  const addOns = rates.addOns.length ? (
    <fieldset className="grid gap-2">
      <legend className={cn(fieldLabel, "mb-2")}>{copy.addOns}</legend>
      {rates.addOns.map((addOn) => (
        <label key={addOn.id} className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="size-5 accent-primary"
            checked={input.addOns.includes(addOn.id)}
            onChange={(e) => toggleAddOn(addOn.id, e.target.checked)}
          />
          <span className="flex-1">{addOn.label}</span>
          <span className="text-muted-foreground">+{formatMoney(addOn.price, rates)}</span>
        </label>
      ))}
    </fieldset>
  ) : null;

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("rounded-2xl border bg-card text-card-foreground shadow-lg", compact ? "p-5 sm:p-6" : "p-6 sm:p-8", className)}
    >
      <h2 id={`${id}-title`} className="font-heading text-xl font-bold">
        {title}
      </h2>

      <div className={cn("mt-4 grid", compact ? "gap-4" : "gap-5")}>
        <div className={cn("grid gap-4", !compact && "sm:grid-cols-[1fr_auto]")}>
          <div className="grid gap-2">
            <label htmlFor={`${id}-service`} className={fieldLabel}>
              {copy.service}
            </label>
            <select id={`${id}-service`} className={select} value={input.service} onChange={(e) => setService(e.target.value)}>
              {services.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
          {rate ? (
            <div className="grid gap-2">
              <label htmlFor={`${id}-qty`} className={fieldLabel}>
                {copy.quantity}
              </label>
              <div className="flex h-11 items-center rounded-md border border-input">
                <button
                  type="button"
                  className="flex size-11 shrink-0 items-center justify-center rounded-l-md hover:bg-accent disabled:opacity-40"
                  onClick={() => setQuantity(input.quantity - 1)}
                  disabled={input.quantity <= rate.minQty}
                  aria-label={copy.decrease}
                >
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <input
                  id={`${id}-qty`}
                  type="number"
                  inputMode="numeric"
                  min={rate.minQty}
                  max={rate.maxQty}
                  value={input.quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  aria-describedby={`${id}-unit`}
                  className="h-full w-12 [appearance:textfield] border-x border-input bg-transparent text-center text-base font-semibold outline-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  className="flex size-11 shrink-0 items-center justify-center rounded-r-md hover:bg-accent disabled:opacity-40"
                  onClick={() => setQuantity(input.quantity + 1)}
                  disabled={input.quantity >= rate.maxQty}
                  aria-label={copy.increase}
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
              <p id={`${id}-unit`} className={cn("text-xs text-muted-foreground", !compact && "sm:max-w-36")}>
                {input.quantity === 1 ? rate.unit : rate.unitPlural}
              </p>
            </div>
          ) : null}
        </div>

        <fieldset>
          <legend className={cn(fieldLabel, "mb-2")}>{copy.urgency}</legend>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
            {rates.urgency.map((u) => (
              <label
                key={u.id}
                className="relative flex min-h-10 cursor-pointer items-center justify-center rounded-md px-2 text-center text-sm font-medium transition-colors has-[:checked]:bg-background has-[:checked]:text-primary has-[:checked]:shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
              >
                <input
                  type="radio"
                  name={`${id}-urgency`}
                  value={u.id}
                  checked={input.urgency === u.id}
                  onChange={() => update({ urgency: u.id })}
                  className="sr-only"
                />
                {u.label}
              </label>
            ))}
          </div>
          {urgency?.note ? <p className="mt-2 text-xs text-muted-foreground">{urgency.note}</p> : null}
        </fieldset>

        <div className="grid gap-2">
          <label htmlFor={`${id}-property`} className={fieldLabel}>
            {copy.property}
          </label>
          <select id={`${id}-property`} className={select} value={input.property} onChange={(e) => update({ property: e.target.value })}>
            {rates.property.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {compact && addOns ? (
          <details className="group rounded-lg border px-4 py-1">
            <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between text-sm font-medium">
              {copy.addOns}
              <Plus className="size-4 transition-transform group-open:rotate-45" aria-hidden="true" />
            </summary>
            <div className="pb-3">{addOns}</div>
          </details>
        ) : (
          addOns
        )}

        <div className="rounded-xl bg-accent p-4" aria-live="polite" aria-atomic="true">
          <p className="text-sm text-accent-foreground">{copy.result}</p>
          <p className="font-heading text-3xl font-extrabold tracking-tight text-primary">
            {result ? `${formatMoney(result.low, rates)} – ${formatMoney(result.high, rates)}` : "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{copy.note}</p>
        </div>

        <Button asChild size="lg" className="h-12 text-base">
          <Link href={`${quoteHref}?${estimateToQuery(input)}`} prefetch={false}>
            {copy.book}
          </Link>
        </Button>
        <p className="-mt-2 text-center text-xs text-muted-foreground">
          {copy.visitCharge.replace("{amount}", formatMoney(rates.visitCharge, rates))}
        </p>
      </div>
    </section>
  );
}
