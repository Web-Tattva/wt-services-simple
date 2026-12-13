import { Inter, Plus_Jakarta_Sans } from "next/font/google";

/** "modern": Plus Jakarta Sans headings + Inter body. Trades and home services. */
const body = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--wt-font-body",
});

const heading = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700", "800"],
  variable: "--wt-font-heading",
});

export const pairing = { name: "modern", body, heading } as const;
