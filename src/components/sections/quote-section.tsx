import { QuoteForm } from "@/components/features/quote-form";
import { Section } from "@/components/primitives";

import type { SectionBaseProps } from "./types";

/** Get-a-quote page body: the multi-step QuoteForm with its live estimate. */
export function QuoteSection({ tone, form }: SectionBaseProps & { form: React.ComponentProps<typeof QuoteForm> }) {
  return (
    <Section tone={tone}>
      <QuoteForm {...form} />
    </Section>
  );
}
