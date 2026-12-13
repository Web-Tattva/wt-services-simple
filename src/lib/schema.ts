/**
 * zod schemas for every content file (content/*.json, data/*.json) and for form input.
 *
 * - Objects are strict: an unknown or misspelled key is an error, not silently ignored.
 * - `pnpm validate` (scripts/validate-content.ts) runs these plus cross-file checks.
 * - src/lib/data.ts parses with these too, so `pnpm build` fails on invalid content.
 *
 * This file is imported by client components (contact form), so keep it free of
 * heavy imports: only zod and plain string lists.
 */
import { z } from "zod";

import { ICON_NAMES } from "@/components/primitives/icon-names";
import { BUSINESS_CATEGORIES } from "@/lib/seo/categories";
import { COLOR_PRESET_NAMES } from "@/theme/presets";

/* -------------------------------------------------------------------------- */
/* Building blocks                                                            */
/* -------------------------------------------------------------------------- */

export const text = z.string().trim().min(1, "Must not be empty");

/** Internal path ("/about"), in-page anchor ("#contact"), or absolute http(s)/mailto/tel URL. */
export const href = text.refine(
  (v) => /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/.test(v),
  "Must start with '/', '#', 'https://', 'http://', 'mailto:' or 'tel:'",
);

/** Image path in /public (starts with "/") or an absolute https URL. */
export const imageSrc = text.refine(
  (v) => /^(\/(?!\/)|https:\/\/)/.test(v),
  "Must be a /public path (starting with '/') or an https:// URL",
);

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

const time24 = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24h HH:MM, e.g. 09:30");

export const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
export const daySchema = z.enum(DAYS);

export const iconName = z.enum(ICON_NAMES);

export const SOCIAL_PLATFORMS = [
  "facebook",
  "instagram",
  "youtube",
  "whatsapp",
  "x",
  "linkedin",
  "pinterest",
  "google",
  "threads",
  "telegram",
] as const;

export const linkSchema = z.strictObject({
  label: text,
  href,
});

export const imageSchema = z.strictObject({
  src: imageSrc,
  alt: z.string().trim(), // "" is allowed for purely decorative images
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Optional tiny base64 placeholder. If omitted, a neutral shimmer is used. */
  blurDataURL: z.string().startsWith("data:image/").optional(),
});

export const sectionCopySchema = z.strictObject({
  eyebrow: text.optional(),
  title: text,
  subtitle: text.optional(),
});

export const pageSeoSchema = z.strictObject({
  title: text,
  description: text.max(300),
});

const pageHeaderSchema = z.strictObject({
  title: text,
  subtitle: text.optional(),
});

/* -------------------------------------------------------------------------- */
/* content/site.json                                                          */
/* -------------------------------------------------------------------------- */

const addressSchema = z.strictObject({
  street: text,
  locality: z.string().trim(), // area / neighbourhood, may be ""
  city: text,
  region: text, // state / province
  postalCode: text,
  country: text,
  countryCode: z.string().regex(/^[A-Z]{2}$/, "ISO 3166-1 alpha-2, e.g. IN"),
});

const hoursSchema = z.strictObject({
  days: z.array(daySchema).min(1),
  opens: time24,
  closes: time24,
});

const uiSchema = z.strictObject({
  skipToContent: text,
  home: text,
  openMenu: text,
  closeMenu: text,
  close: text,
  breadcrumb: text,
  menuTitle: text,
  toggleTheme: text,
  callNow: text,
  whatsapp: text,
  whatsappAria: text,
  email: text,
  getDirections: text,
  learnMore: text,
  viewAll: text,
  backToServices: text,
  sampleBadge: text,
  externalLinkSuffix: text,
  contactInfo: z.strictObject({
    phone: text,
    email: text,
    address: text,
    hours: text,
    closed: text,
  }),
  days: z.strictObject({
    Mo: text,
    Tu: text,
    We: text,
    Th: text,
    Fr: text,
    Sa: text,
    Su: text,
  }),
  map: z.strictObject({
    load: text,
    note: text,
    iframeTitle: text,
  }),
  video: z.strictObject({
    play: text,
  }),
  cookie: z.strictObject({
    message: text,
    accept: text,
    decline: text,
    policyLink: text,
  }),
  form: z.strictObject({
    labels: z.strictObject({
      name: text,
      phone: text,
      email: text,
      service: text,
      message: text,
      consent: text,
    }),
    placeholders: z.strictObject({
      name: z.string(),
      phone: z.string(),
      email: z.string(),
      message: z.string(),
    }),
    optional: text,
    selectService: text,
    submit: text,
    submitting: text,
    successTitle: text,
    successMessage: text,
    errorMessage: text,
    errors: z.strictObject({
      required: text,
      invalidEmail: text,
      invalidPhone: text,
      tooShort: text,
      tooLong: text,
      consent: text,
    }),
  }),
  footer: z.strictObject({
    contact: text,
    legal: text,
    followUs: text,
    gstin: text,
  }),
  legal: z.strictObject({
    lastUpdated: text,
  }),
  notFound: z.strictObject({
    code: text,
    title: text,
    message: text,
    cta: text,
  }),
  estimate: z.strictObject({
    service: text,
    quantity: text,
    decrease: text,
    increase: text,
    urgency: text,
    property: text,
    addOns: text,
    result: text,
    /** {amount} = formatted visit charge. */
    visitCharge: text,
    note: text,
    book: text,
  }),
  slider: z.strictObject({
    /** aria-label of the range input. */
    label: text,
    before: text,
    after: text,
  }),
  projects: z.strictObject({
    duration: text,
    cost: text,
    location: text,
    service: text,
  }),
  reviews: z.strictObject({
    average: text,
    /** {count} */
    basedOn: text,
    /** {count} */
    starRow: text,
    service: text,
  }),
  areas: z.strictObject({
    responseTime: text,
    pincode: text,
    /** {area} */
    viewArea: text,
    mapTitle: text,
    youAreHere: text,
  }),
  quote: z.strictObject({
    steps: z.array(text).length(4),
    /** {current} {total} */
    stepOf: text,
    next: text,
    back: text,
    submit: text,
    submitting: text,
    edit: text,
    labels: z.strictObject({
      area: text,
      address: text,
      date: text,
      timeSlot: text,
      notes: text,
    }),
    placeholders: z.strictObject({
      address: z.string(),
      notes: z.string(),
    }),
    selectArea: text,
    timeSlots: z.array(text).min(1),
    reviewTitle: text,
    estimateTitle: text,
    successTitle: text,
    /** {reference} {name} */
    successMessage: text,
    referenceLabel: text,
    startOver: text,
  }),
});

/* Section keys. Each page lists the sections it renders, in order, in site.json
 * (pages.<page>.sections). Shared sections can appear on any page; page sections only
 * on their own page. See src/components/sections/registry.tsx. */
export const SHARED_SECTION_KEYS = [
  "trustBadges",
  "services",
  "process",
  "estimate",
  "beforeAfter",
  "stats",
  "reviews",
  "serviceAreas",
  "faq",
  "team",
  "cta",
] as const;
export type SharedSectionKey = (typeof SHARED_SECTION_KEYS)[number];

export const PAGE_SECTION_KEYS = {
  home: ["hero"],
  about: ["story", "values"],
  services: [],
  serviceDetail: ["detail", "areaLinks"],
  areas: ["areaIndex"],
  areaDetail: ["areaIntro", "areaServices", "nearbyAreas"],
  serviceArea: ["serviceAreaIntro", "nearbyAreas"],
  projects: ["projectGrid"],
  reviews: ["reviewSummary", "reviewList"],
  faq: ["faqList"],
  quote: ["quoteForm"],
  contact: ["contactMain", "map"],
} as const satisfies Record<string, readonly string[]>;
export type PageSectionsKey = keyof typeof PAGE_SECTION_KEYS;
export type SectionKeyFor<P extends PageSectionsKey> =
  | SharedSectionKey
  | (typeof PAGE_SECTION_KEYS)[P][number];

/** Ordered, unique list of section keys allowed on page P. */
function sectionsFor<P extends PageSectionsKey>(page: P) {
  const allowed = [...SHARED_SECTION_KEYS, ...PAGE_SECTION_KEYS[page]] as unknown as [
    SectionKeyFor<P>,
    ...SectionKeyFor<P>[],
  ];
  return z
    .array(z.enum(allowed))
    .min(1)
    .refine((keys) => new Set(keys).size === keys.length, "Each section may appear only once per page");
}

/** {area}, {service}, {city}, {responseTime} templates for generated area pages. */
const templatedSeoSchema = z.strictObject({
  title: text,
  description: text.max(300),
});

const pagesSchema = z.strictObject({
  home: z.strictObject({
    seo: pageSeoSchema,
    sections: sectionsFor("home"),
    hero: z.strictObject({
      eyebrow: text.optional(),
      title: text,
      subtitle: text,
      /** Small label above the big phone number, e.g. "Call 24x7". */
      phoneLabel: text,
      primaryCta: linkSchema,
      secondaryCta: linkSchema.optional(),
      highlights: z.array(text).max(4),
      /** Show the estimate calculator inside the hero (the "signature moment"). */
      showEstimate: z.boolean(),
    }),
  }),
  about: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("about"),
    story: z.strictObject({
      title: text,
      paragraphs: z.array(text).min(1),
      image: imageSchema.optional(),
    }),
    values: sectionCopySchema.extend({
      items: z
        .array(z.strictObject({ icon: iconName, title: text, description: text }))
        .max(6),
    }),
  }),
  services: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("services"),
    detail: z.strictObject({
      sections: sectionsFor("serviceDetail"),
      featuresTitle: text,
      priceTitle: text,
      priceNote: text,
      ctaTitle: text,
      ctaSubtitle: text.optional(),
      areaLinksTitle: text,
      areaLinksSubtitle: text.optional(),
    }),
  }),
  areas: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("areas"),
    detail: z.strictObject({
      sections: sectionsFor("areaDetail"),
      /** {area} {city} {responseTime} */
      seo: templatedSeoSchema,
      title: text,
      subtitle: text,
      intro: z.array(text).min(1),
      servicesTitle: text,
      nearbyTitle: text,
    }),
    serviceArea: z.strictObject({
      sections: sectionsFor("serviceArea"),
      /** {service} {area} {city} {responseTime} {price} */
      seo: templatedSeoSchema,
      title: text,
      subtitle: text,
      intro: z.array(text).min(1),
      nearbyTitle: text,
    }),
  }),
  projects: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("projects"),
  }),
  reviews: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("reviews"),
    /** Optional "Review us on Google" link. */
    writeReview: linkSchema.optional(),
  }),
  faq: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("faq"),
  }),
  quote: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("quote"),
    form: sectionCopySchema,
    asideTitle: text,
    asideNote: text,
  }),
  contact: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("contact"),
    form: sectionCopySchema,
    info: sectionCopySchema,
    map: sectionCopySchema,
  }),
});

/** Copy for shared sections, used on every page that lists them. */
const blocksSchema = z.strictObject({
  trustBadges: sectionCopySchema,
  services: sectionCopySchema,
  process: sectionCopySchema,
  estimate: sectionCopySchema,
  beforeAfter: sectionCopySchema,
  stats: sectionCopySchema,
  reviews: sectionCopySchema,
  serviceAreas: sectionCopySchema,
  faq: sectionCopySchema,
  team: sectionCopySchema,
  cta: z.strictObject({
    title: text,
    subtitle: text.optional(),
    primary: linkSchema,
    secondary: linkSchema.optional(),
  }),
});

export const siteSchema = z.strictObject({
  /** Canonical production origin, no trailing slash. Used for canonical URLs, sitemap, OG. */
  url: z
    .url({ protocol: /^https?$/ })
    .refine((v) => !v.endsWith("/"), "No trailing slash, e.g. https://example.com"),
  /** BCP 47 locale for <html lang> and Open Graph, e.g. en-IN. */
  locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, "e.g. en or en-IN"),
  business: z.strictObject({
    name: text,
    legalName: text,
    tagline: text,
    description: text.max(500),
    category: z.enum(BUSINESS_CATEGORIES),
    /** Optional schema.org type override, e.g. "Dentist". Wins over the category mapping. */
    schemaType: text.optional(),
    foundedYear: z.number().int().min(1800).max(2100).optional(),
    /** schema.org priceRange, e.g. "₹₹" */
    priceRange: text.optional(),
    /** Optional logo. If omitted, the business name is shown as text. */
    logo: imageSchema.optional(),
  }),
  contact: z.strictObject({
    /** Display format, e.g. "+91 98765 43210". tel: link is derived from it. */
    phone: text.regex(/^\+?[\d\s\-()]{7,20}$/, "Digits, spaces, +, -, ( ) only"),
    /** Digits only with country code, no +, e.g. 919876543210. */
    whatsapp: z.string().regex(/^\d{8,15}$/, "Digits only incl. country code, no +"),
    /** Prefilled WhatsApp message. {name} is replaced with the business name. */
    whatsappMessage: text,
    email: z.email(),
    address: addressSchema,
    geo: z.strictObject({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }),
    hours: z.array(hoursSchema),
    /** Optional free text under the hours, e.g. "Open on public holidays by appointment". */
    hoursNote: text.optional(),
  }),
  social: z.array(
    z.strictObject({
      platform: z.enum(SOCIAL_PLATFORMS),
      url: z.url({ protocol: /^https$/ }),
      label: text,
    }),
  ),
  youtube: z.strictObject({
    channelUrl: z.url({ protocol: /^https$/ }).optional(),
    /** 11-character YouTube video id shown on the home page. Omit to hide the video section. */
    featuredVideoId: z
      .string()
      .regex(/^[\w-]{11}$/, "11-character YouTube video id")
      .optional(),
    featuredVideoTitle: text.optional(),
  }),
  nav: z.strictObject({
    main: z.array(linkSchema).min(1).max(8),
    cta: linkSchema,
  }),
  footer: z.strictObject({
    about: text,
    columns: z.array(z.strictObject({ title: text, links: z.array(linkSchema).min(1) })).max(3),
    /** {year} and {name} are replaced at build time. */
    copyright: text,
  }),
  seo: z.strictObject({
    /** Must contain %s, e.g. "%s | Business Name". */
    titleTemplate: text.refine((v) => v.includes("%s"), "Must contain %s"),
    defaultTitle: text,
    description: text.max(300),
    keywords: z.array(text),
    twitterHandle: z
      .string()
      .regex(/^@\w{1,15}$/, "e.g. @business")
      .optional(),
    /** true = ask search engines not to index (demo / staging sites). */
    noindex: z.boolean(),
  }),
  compliance: z.strictObject({
    cookieNotice: z.boolean(),
    legalPages: z.strictObject({
      privacy: z.boolean(),
      terms: z.boolean(),
      refund: z.boolean(),
      shipping: z.boolean(),
    }),
    legalLastUpdated: z.iso.date(),
    /** City/state whose courts have jurisdiction, used in the terms page. */
    jurisdiction: text,
    gstin: text.optional(),
    grievanceOfficer: z
      .strictObject({
        name: text,
        email: z.email(),
      })
      .optional(),
    /**
     * Disclaimer gate shown before any content until the visitor accepts it
     * (e.g. Bar Council of India rules for advocates, ICAI guidance for CAs). Off by default.
     */
    disclaimerGate: z.strictObject({
      enabled: z.boolean(),
      title: text,
      paragraphs: z.array(text).min(1),
      acceptLabel: text,
      declineLabel: text,
      /** Where "decline" sends the visitor. */
      declineHref: z.url({ protocol: /^https$/ }),
    }),
  }),
  features: z.strictObject({
    /** Lite mode: disables smooth scroll and reveal animations (for low-end/fast sites). */
    lite: z.boolean(),
    smoothScroll: z.boolean(),
    whatsappButton: z.boolean(),
    mobileCallBar: z.boolean(),
    themeToggle: z.boolean(),
    /** Thin "emergency? call now" bar above the header on every page. */
    emergencyBar: z.boolean(),
  }),
  theme: z.strictObject({
    defaultMode: z.enum(["light", "dark", "system"]),
    /** Colour preset from src/theme/tokens.ts COLOR_PRESETS (blue | green | orange). Font pairing: src/theme/fonts.ts. */
    colorPreset: z.enum(COLOR_PRESET_NAMES),
  }),
  emergency: z.strictObject({
    /** Short bold label, e.g. "24x7 emergency". */
    label: text,
    message: text,
    callLabel: text,
  }),
  demoBadge: z.strictObject({
    enabled: z.boolean(),
    label: text,
    href: z.url({ protocol: /^https$/ }),
  }),
  forms: z.strictObject({
    /**
     * Optional HTTPS endpoint that receives contact form JSON via POST
     * (e.g. a form service). Empty = stub mode: nothing is sent.
     */
    endpoint: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
  }),
  blocks: blocksSchema,
  pages: pagesSchema,
  ui: uiSchema,
});

export type Site = z.infer<typeof siteSchema>;
export type Blocks = Site["blocks"];
export type UiStrings = Site["ui"];
export type Link = z.infer<typeof linkSchema>;
export type ImageData = z.infer<typeof imageSchema>;
export type SectionCopy = z.infer<typeof sectionCopySchema>;
export type Day = z.infer<typeof daySchema>;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

/* -------------------------------------------------------------------------- */
/* data/*.json                                                                */
/* -------------------------------------------------------------------------- */

/** `sample: true` marks placeholder content that must be replaced before a site goes live. */
const sample = z.boolean();

export const serviceSchema = z.strictObject({
  slug,
  title: text,
  summary: text.max(200),
  description: z.array(text).min(1),
  icon: iconName,
  image: imageSchema.optional(),
  features: z.array(text),
  /** Display string, e.g. "From ₹999". Omit to hide. */
  price: text.optional(),
  featured: z.boolean(),
  seo: pageSeoSchema.optional(),
});

export const teamMemberSchema = z.strictObject({
  name: text,
  role: text,
  bio: text.optional(),
  image: imageSchema.optional(),
  sample,
});

export const testimonialSchema = z.strictObject({
  name: text,
  location: text.optional(),
  quote: text,
  rating: z.number().int().min(1).max(5),
  /** Optional links to data/services.json and data/areas.json slugs (filters per page). */
  service: slug.optional(),
  area: slug.optional(),
  /** Display date, e.g. "Oct 2026". */
  date: text.optional(),
  sample,
});

export const faqSchema = z.strictObject({
  question: text,
  answer: text,
  /** Service slugs this question also appears on (service detail pages). */
  services: z.array(slug).optional(),
});

export const areaSchema = z.strictObject({
  slug,
  name: text,
  pincode: z.string().regex(/^\d{6}$/, "6-digit PIN code"),
  /** Display string, e.g. "30–45 min". */
  responseTime: text,
  summary: text.max(240),
  landmarks: z.array(text),
  geo: z.strictObject({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  /** Slugs of areas shown as "nearby". */
  nearby: z.array(slug),
});

export const projectSchema = z.strictObject({
  slug,
  title: text,
  summary: text.max(240),
  service: slug,
  area: slug,
  duration: text,
  cost: text,
  before: imageSchema,
  after: imageSchema,
  featured: z.boolean(),
  sample,
});

export const trustBadgeSchema = z.strictObject({
  icon: iconName,
  title: text,
  detail: text.optional(),
});

export const processStepSchema = z.strictObject({
  icon: iconName,
  title: text,
  description: text,
});

const option = z.strictObject({ id: slug, label: text });

export const ratesSchema = z.strictObject({
  /** ISO 4217, e.g. INR. */
  currency: z.string().regex(/^[A-Z]{3}$/),
  /** Number formatting locale, e.g. en-IN (lakh grouping). */
  locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/),
  /** Shown as a note; included in the estimate. */
  visitCharge: z.number().nonnegative(),
  /** Estimate range is total x (1 - spread) .. total x (1 + spread). */
  spread: z.number().min(0).max(0.5),
  /** Round low/high to the nearest multiple of this. */
  roundTo: z.number().int().positive(),
  services: z
    .array(
      z.strictObject({
        /** Slug in data/services.json. */
        service: slug,
        unit: text,
        unitPlural: text,
        base: z.number().nonnegative(),
        perUnit: z.number().nonnegative(),
        minQty: z.number().int().positive(),
        maxQty: z.number().int().positive(),
        defaultQty: z.number().int().positive(),
      }),
    )
    .min(1),
  urgency: z.array(option.extend({ multiplier: z.number().positive(), note: text.optional() })).min(1),
  property: z.array(option.extend({ multiplier: z.number().positive() })).min(1),
  addOns: z.array(option.extend({ price: z.number().nonnegative() })),
});

export const statSchema = z.strictObject({
  value: text,
  label: text,
  sample,
});

export const servicesSchema = z.array(serviceSchema);
export const teamSchema = z.array(teamMemberSchema);
export const testimonialsSchema = z.array(testimonialSchema);
export const faqsSchema = z.array(faqSchema);
export const statsSchema = z.array(statSchema);
export const areasSchema = z.array(areaSchema);
export const projectsSchema = z.array(projectSchema);
export const trustBadgesSchema = z.array(trustBadgeSchema);
export const processSchema = z.array(processStepSchema);

export type Service = z.infer<typeof serviceSchema>;
export type TeamMember = z.infer<typeof teamMemberSchema>;
export type Testimonial = z.infer<typeof testimonialSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type Stat = z.infer<typeof statSchema>;
export type Area = z.infer<typeof areaSchema>;
export type Project = z.infer<typeof projectSchema>;
export type TrustBadge = z.infer<typeof trustBadgeSchema>;
export type ProcessStep = z.infer<typeof processStepSchema>;
export type Rates = z.infer<typeof ratesSchema>;

/* -------------------------------------------------------------------------- */
/* content/legal.json                                                         */
/* -------------------------------------------------------------------------- */

export const LEGAL_KEYS = ["privacy", "terms", "refund", "shipping"] as const;
export type LegalKey = (typeof LEGAL_KEYS)[number];

export const legalSchema = z.strictObject({
  pages: z
    .array(
      z.strictObject({
        key: z.enum(LEGAL_KEYS),
        slug,
        title: text,
        description: text.max(300),
        intro: z.array(text),
        sections: z
          .array(
            z.strictObject({
              heading: text,
              paragraphs: z.array(text).default([]),
              list: z.array(text).default([]),
            }),
          )
          .min(1),
      }),
    )
    .refine(
      (pages) => LEGAL_KEYS.every((k) => pages.filter((p) => p.key === k).length === 1),
      `Exactly one page per key: ${LEGAL_KEYS.join(", ")}`,
    ),
});

export type Legal = z.infer<typeof legalSchema>;
export type LegalPage = Legal["pages"][number];

/* -------------------------------------------------------------------------- */
/* Forms                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Error messages are codes (keys of ui.form.errors in site.json), not text,
 * so the same schema works on client and server and copy stays in JSON.
 */
export type FormErrorCode = keyof UiStrings["form"]["errors"];
const err = (code: FormErrorCode) => ({ error: code });

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, err("required")).min(2, err("tooShort")).max(80, err("tooLong")),
  phone: z
    .string()
    .trim()
    .min(1, err("required"))
    .regex(/^\+?[\d\s\-()]{7,20}$/, err("invalidPhone")),
  email: z.union([z.literal(""), z.email(err("invalidEmail")).max(120, err("tooLong"))]),
  service: z.string().max(120, err("tooLong")),
  message: z.string().trim().min(1, err("required")).min(10, err("tooShort")).max(2000, err("tooLong")),
  consent: z.boolean().refine((v) => v, err("consent")),
  /** Honeypot: real users never fill this hidden field. */
  company: z.string().max(0).optional(),
});

export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ContactFormValues = z.output<typeof contactFormSchema>;

export const quoteFormSchema = z.object({
  service: z.string().min(1, err("required")),
  quantity: z.number().int().min(1, err("required")).max(999, err("tooLong")),
  urgency: z.string().min(1, err("required")),
  property: z.string().min(1, err("required")),
  addOns: z.array(z.string()),
  area: z.string().min(1, err("required")),
  address: z.string().trim().min(1, err("required")).min(8, err("tooShort")).max(240, err("tooLong")),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, err("required")),
  timeSlot: z.string().min(1, err("required")),
  name: contactFormSchema.shape.name,
  phone: contactFormSchema.shape.phone,
  email: contactFormSchema.shape.email,
  notes: z.string().trim().max(1000, err("tooLong")),
  consent: contactFormSchema.shape.consent,
  company: z.string().max(0).optional(),
});

export type QuoteFormInput = z.input<typeof quoteFormSchema>;
export type QuoteFormValues = z.output<typeof quoteFormSchema>;

export type FormKind = "contact" | "quote";
export type SubmitFormResult =
  | { ok: true; reference: string }
  | { ok: false; error: "invalid" | "network" };
