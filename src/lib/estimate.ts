/**
 * Estimate calculator maths. Client-safe (type-only imports), shared by the
 * EstimateCalculator and the QuoteForm so both always show the same numbers.
 *
 * total = (base + perUnit x (quantity - 1)) x urgency.multiplier x property.multiplier + add-ons
 * range = round(total x (1 - spread)) .. round(total x (1 + spread)), rounded to `roundTo`.
 * All numbers come from data/rates.json.
 */
import type { Rates } from "./schema";

export type EstimateInput = {
  service: string;
  quantity: number;
  urgency: string;
  property: string;
  addOns: string[];
};

export type Estimate = {
  low: number;
  high: number;
  total: number;
};

export type ServiceRate = Rates["services"][number];

export function rateFor(rates: Rates, service: string): ServiceRate | undefined {
  return rates.services.find((r) => r.service === service);
}

export function clampQuantity(rate: ServiceRate, quantity: number): number {
  if (!Number.isFinite(quantity)) return rate.defaultQty;
  return Math.min(rate.maxQty, Math.max(rate.minQty, Math.round(quantity)));
}

export function calculateEstimate(rates: Rates, input: EstimateInput): Estimate | null {
  const rate = rateFor(rates, input.service);
  if (!rate) return null;
  const quantity = clampQuantity(rate, input.quantity);
  const urgency = rates.urgency.find((u) => u.id === input.urgency) ?? rates.urgency[0];
  const property = rates.property.find((p) => p.id === input.property) ?? rates.property[0];
  const addOns = rates.addOns
    .filter((a) => input.addOns.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);

  const labour = (rate.base + rate.perUnit * (quantity - 1)) * (urgency?.multiplier ?? 1) * (property?.multiplier ?? 1);
  const total = labour + addOns;
  const step = rates.roundTo;
  return {
    total: Math.round(total),
    low: Math.max(step, Math.floor((total * (1 - rates.spread)) / step) * step),
    high: Math.ceil((total * (1 + rates.spread)) / step) * step,
  };
}

/** Default inputs: first service with a rate (or `service` if given), its default quantity. */
export function defaultEstimateInput(rates: Rates, service?: string): EstimateInput {
  const rate = (service && rateFor(rates, service)) || rates.services[0];
  return {
    service: rate?.service ?? "",
    quantity: rate?.defaultQty ?? 1,
    urgency: rates.urgency[0]?.id ?? "",
    property: rates.property[0]?.id ?? "",
    addOns: [],
  };
}

/** "₹1,250" with the locale's grouping (en-IN: 1,25,000). */
export function formatMoney(value: number, rates: Pick<Rates, "locale" | "currency">): string {
  return new Intl.NumberFormat(rates.locale, {
    style: "currency",
    currency: rates.currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/** Query string for /quote so a calculator result can be carried into the quote form. */
export function estimateToQuery(input: EstimateInput): string {
  const params = new URLSearchParams({
    service: input.service,
    qty: String(input.quantity),
    urgency: input.urgency,
    property: input.property,
  });
  if (input.addOns.length) params.set("addons", input.addOns.join(","));
  return params.toString();
}

export function estimateFromQuery(rates: Rates, search: string): Partial<EstimateInput> {
  const params = new URLSearchParams(search);
  const out: Partial<EstimateInput> = {};
  const service = params.get("service");
  const rate = service ? rateFor(rates, service) : undefined;
  if (rate) {
    out.service = rate.service;
    const qty = Number(params.get("qty"));
    if (qty) out.quantity = clampQuantity(rate, qty);
  }
  const urgency = params.get("urgency");
  if (urgency && rates.urgency.some((u) => u.id === urgency)) out.urgency = urgency;
  const property = params.get("property");
  if (property && rates.property.some((p) => p.id === property)) out.property = property;
  const addOns = params.get("addons")?.split(",").filter((id) => rates.addOns.some((a) => a.id === id));
  if (addOns?.length) out.addOns = addOns;
  return out;
}
