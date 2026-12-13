"use client";

import { useEffect, useRef } from "react";

import { DISCLAIMER_STORAGE_KEY } from "@/lib/paths";

/** "I agree" button of the DisclaimerGate. Remembers the choice in localStorage. */
export function DisclaimerAccept({ label }: { label: string }) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.hasAttribute("data-disclaimer-ok")) return;
    ref.current?.focus();
    const main = document.getElementById("main");
    main?.setAttribute("inert", "");
    return () => main?.removeAttribute("inert");
  }, []);

  function accept() {
    try {
      localStorage.setItem(DISCLAIMER_STORAGE_KEY, "1");
    } catch {
      // storage blocked: accept for this page view only
    }
    document.documentElement.setAttribute("data-disclaimer-ok", "");
    document.getElementById("main")?.removeAttribute("inert");
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={accept}
      className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 font-medium text-primary-foreground hover:bg-primary/90"
    >
      {label}
    </button>
  );
}
