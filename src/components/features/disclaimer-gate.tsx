import { DISCLAIMER_STORAGE_KEY } from "@/lib/paths";
import { DisclaimerAccept } from "./disclaimer-accept";

type DisclaimerGateProps = {
  title: string;
  paragraphs: string[];
  acceptLabel: string;
  declineLabel: string;
  declineHref: string;
};

/**
 * Compliance disclaimer gate (site.json compliance.disclaimerGate, off by default).
 * For professions that may not advertise or solicit, e.g. advocates (Bar Council of India)
 * and some CA/CS practices: the visitor must accept before seeing the site.
 *
 * Server-rendered, so the text is in the HTML and shows before any JavaScript runs.
 * DisclaimerScript (in <head>) hides it instantly for visitors who already accepted.
 */
export function DisclaimerGate({ title, paragraphs, acceptLabel, declineLabel, declineHref }: DisclaimerGateProps) {
  return (
    <div
      data-disclaimer-gate=""
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-title"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-foreground/60 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border bg-background p-6 shadow-lg sm:p-8">
        <h2 id="disclaimer-title" className="font-heading text-2xl font-bold">
          {title}
        </h2>
        <div className="mt-4 grid max-h-[50vh] gap-3 overflow-y-auto text-sm text-muted-foreground">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <DisclaimerAccept label={acceptLabel} />
          <a
            href={declineHref}
            className="inline-flex h-11 items-center justify-center rounded-md border px-5 font-medium hover:bg-accent"
          >
            {declineLabel}
          </a>
        </div>
      </div>
    </div>
  );
}

/** Inline <head> script: marks the page as accepted before first paint (no flash of the gate). */
export function DisclaimerScript() {
  const code = `try{if(localStorage.getItem(${JSON.stringify(DISCLAIMER_STORAGE_KEY)})==="1")document.documentElement.setAttribute("data-disclaimer-ok","")}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
