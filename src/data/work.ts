export interface Screen {
  src: string;
  label: string;
  /** A full-length page: it scrolls inside its frame as the reader scrolls. */
  long?: boolean;
}

export interface Work {
  id: string;
  name: string;
  line: string;
  type: string;
  /** The project's own colour, used for its card and its whole case study. */
  color: string;
  /** True where that colour needs white text. */
  dark?: boolean;
  device: "browser" | "phone";
  /** One browser screen, or three phone screens: middle, left, right. */
  cover: Screen[];
  /** Shown early in the case study, before the finished design. */
  early: Screen[];
  /** The finished design. */
  gallery: Screen[];
  liveUrl?: string;
}

const DIR = "/assets/images/projects";
const HD = "/assets/images/concept";
const shot = (src: string, label: string, long?: boolean): Screen => ({
  src: src.startsWith("/") ? src : `${DIR}/${src}.webp`,
  label,
  long,
});

/** In the order they are shown, which is also the order of "Next project". */
export const work: Work[] = [
  {
    id: "cranial-space",
    name: "Cranial Space",
    line: "Structured feedback and design challenges for UI/UX designers.",
    type: "Web platform",
    color: "#a9d0ff",
    device: "browser",
    cover: [shot("cranial/dashboard", "Dashboard")],
    early: [shot("cranial/home", "Home page")],
    gallery: [
      shot("cranial/community", "Community"),
      shot("cranial/features", "Features"),
      shot("cranial/onboarding", "Onboarding"),
    ],
    liveUrl: "https://cranial-space-modern.vercel.app/",
  },
  {
    id: "hotspot-mobile",
    name: "HotSpot",
    line: "Shows how busy a bar is before you get there.",
    type: "Mobile app",
    color: "#10131f",
    dark: true,
    device: "phone",
    cover: [shot(`${HD}/hotspot.webp`, "Map"), shot("hotspot/friends", "Friends"), shot("hotspot/activity", "Activity")],
    early: [shot("hotspot/entry", "Log in"), shot("hotspot/onboarding", "Welcome"), shot("hotspot/setup", "Profile setup")],
    gallery: [
      shot("hotspot/home", "Home"),
      shot("hotspot/map", "Live map"),
      shot("hotspot/friends", "Friends out tonight"),
      shot("hotspot/activity", "Activity feed"),
    ],
  },
  {
    id: "happihosts",
    name: "Happihosts",
    line: "Create invitations, send them and track every RSVP.",
    type: "Web app",
    color: "#e9b9a6",
    device: "browser",
    cover: [shot("happihosts/library", "Template library")],
    early: [shot("happihosts/landing", "Landing page", true)],
    gallery: [
      shot("happihosts/overview", "Template overview"),
      shot("happihosts/editor", "Template editor"),
      shot("happihosts/dash", "Host dashboard"),
      shot("happihosts/pricing", "Pricing"),
    ],
  },
  {
    id: "fama-agriculture",
    name: "FAMA",
    line: "Connects communities with sustainable farming.",
    type: "Website",
    color: "#2f6b3a",
    dark: true,
    device: "browser",
    cover: [shot("fama/hero", "Home page")],
    early: [shot("fama/services", "Services", true)],
    gallery: [shot("fama/landing", "Home page, full length", true), shot("fama/about", "About", true)],
  },
  {
    id: "novance-ai",
    name: "Novance AI",
    line: "Credit score and spending, explained in plain terms.",
    type: "Mobile app",
    color: "#bfead3",
    device: "phone",
    cover: [shot(`${HD}/novance.webp`, "Home"), shot("novance/insights", "Insights"), shot("novance/history", "History")],
    early: [shot("novance/welcome", "Welcome"), shot("novance/auth", "Sign up"), shot("novance/security", "Security")],
    gallery: [
      shot("novance/permission", "Data permission"),
      shot("novance/pan", "Connect PAN"),
      shot("novance/gmail", "Connect Gmail"),
      shot("novance/insights", "Insights"),
    ],
  },
  {
    id: "bombay-spices",
    name: "Bombay Spices",
    line: "Rewards, promotions and customer behaviour in one place.",
    type: "Dashboard",
    color: "#ff8a4c",
    device: "browser",
    cover: [shot("bombay/analytics", "Analytics")],
    early: [shot("bombay/dashboard", "Dashboard")],
    gallery: [
      shot("bombay/offers", "Offers and combos"),
      shot("bombay/loyalty", "Loyalty settings"),
      shot("bombay/inventory", "Inventory sync"),
      shot("bombay/transactions", "Transactions and orders"),
    ],
  },
  {
    id: "kotak-redesign",
    name: "Kotak Mahindra Bank",
    line: "A clearer, simpler redesign of the mobile banking app.",
    type: "App redesign",
    color: "#0b3a78",
    dark: true,
    device: "phone",
    cover: [shot("kotak/login", "Log in"), shot("kotak/home", "Home"), shot("kotak/settings", "Settings")],
    early: [shot("kotak/home-full", "Home screen, full length", true)],
    gallery: [
      shot("kotak/register", "Register"),
      shot("kotak/language", "Language"),
      shot("kotak/edit", "Reorder cards"),
      shot("kotak/contact", "Help"),
    ],
  },
  {
    id: "utility-pay",
    name: "Utility Pay",
    line: "Track and pay every household bill from one app.",
    type: "Mobile app",
    color: "#ffc93c",
    device: "phone",
    cover: [shot("utility/home", "Home"), shot("utility/bills", "Bills"), shot("utility/payments", "Payments")],
    early: [],
    gallery: [
      shot("utility/signup", "Log in"),
      shot("utility/home", "Home"),
      shot("utility/add", "Add a bill"),
      shot("utility/payments", "Payments"),
    ],
  },
  {
    id: "snackstop-erp",
    name: "SnackStop",
    line: "Sales, stock and performance across every store.",
    type: "Dashboard",
    color: "#8fbbff",
    device: "browser",
    cover: [shot("snackstop/sales", "Sales analytics")],
    early: [shot("snackstop/overview", "Overview")],
    gallery: [
      shot("snackstop/inventory", "Inventory"),
      shot("snackstop/customers", "Customer analytics"),
      shot("snackstop/stores", "Store management"),
      shot("snackstop/add-store", "Add a store"),
    ],
  },
  {
    id: "parul-university",
    name: "Parul University",
    line: "A student portal that is easier to read and get around.",
    type: "Portal redesign",
    color: "#f2b8c0",
    device: "browser",
    cover: [shot("parul/attendance", "Attendance")],
    early: [],
    gallery: [shot("parul/dashboard", "Dashboard widgets")],
  },
  {
    id: "punccrt",
    name: "PUNCCRT 2025",
    line: "The official site for a national cancer research conference.",
    type: "Website",
    color: "#2f5fe0",
    dark: true,
    device: "browser",
    cover: [shot("punccrt/home-page", "Home page")],
    early: [shot("punccrt/theme-page", "Conference themes", true)],
    gallery: [shot("punccrt/home-page", "Home page, full length", true), shot("punccrt/committee", "Steering committee")],
  },
];
