/** The eight kinds of work in the order of the band, each with the object that stands for it. */
export const range = [
  { kind: "campaigns", name: "Campaigns", shape: "first-commute" },
  { kind: "websites", name: "Websites", shape: "murmuration" },
  { kind: "apps", name: "Apps", shape: "route" },
  { kind: "research", name: "Research", shape: "trust" },
  { kind: "data", name: "Data", shape: "orders" },
  { kind: "german", name: "German", shape: "spiegelruh" },
  { kind: "shifts", name: "Shift work", shape: "torch" },
  { kind: "camera", name: "On camera", shape: "clapper" },
];
export const kinds = ["Campaigns", "Websites", "Apps", "Research", "Data", "German"] as const;
export type Kind = (typeof kinds)[number];
// What one project of each kind is called, and other words people search for.
export const oneOf: Record<Kind, string> = { Campaigns: "Campaign", Websites: "Website", Apps: "App", Research: "Research", Data: "Data", German: "German" };
const alsoCalled: Record<Kind, string> = {
  Campaigns: "marketing advertising",
  Websites: "digital build web design",
  Apps: "digital build tool prototype",
  Research: "analysis customer insight",
  Data: "analytics analysis",
  German: "deutsch language",
};
export type ProjectVisualKind =
  | "route"
  | "planner"
  | "campaign"
  | "web"
  | "trust"
  | "loans"
  | "nature"
  | "research"
  | "data"
  | "churn"
  | "olist"
  | "service"
  | "powerbi"
  | "decision"
  | "peaky"
  | "bakery"
  | "first-commute"
  | "spiegelruh"
  | "murmuration";
export type PortfolioProject = {
  id: string;
  title: string;
  // The main kind first.
  kinds: Kind[];
  summary: string;
  basis: string;
  href: string;
  visual: ProjectVisualKind;
  keywords: string;
  priority?: number;
  demo?: string;
};

export const portfolioProjects: PortfolioProject[] = [
  {
    id: "murmuration",
    keywords: "website web design credit union accessibility ux prototype",
    priority: 6,
    demo: "/murmuration/",
    title: "Murmuration, reimagined",
    kinds: ["Websites"],
    summary:
      "Two ways into a website for credit unions, one for staff and one for members.",
    basis: "Independent redesign · unaffiliated",
    href: "/murmuration-redesign",
    visual: "murmuration",
  },
  {
    id: "first-commute",
    keywords: "workshop booking campaign email ads",
    priority: 2,
    demo: "/first-commute/demo/",
    title: "First Commute",
    kinds: ["Campaigns", "Apps"],
    summary:
      "Two social ads, an email and a mobile booking demo for a beginner cycling workshop.",
    basis: "Campaign for a fictional cycling studio",
    href: "/first-commute",
    visual: "first-commute",
  },
  {
    id: "spiegelruh",
    keywords:
      "German deutsch copywriting attribution social media mirror content",
    priority: 4,
    title: "Spiegelruh",
    kinds: ["German", "Campaigns"],
    summary:
      "A German creator launch with original copy and a sample attribution report.",
    basis: "Fictional brand · sample campaign data",
    href: "/spiegelruh",
    visual: "spiegelruh",
  },
  {
    id: "route",
    keywords:
      "dispatch software app javascript transport modelling prototype cost allocation",
    priority: 5,
    demo: "/demos/RouteAndMargin.html",
    title: "Route & Margin",
    kinds: ["Apps"],
    summary:
      "A vehicle breaks down. Compare four ways to cover its deliveries and what each one earns.",
    basis: "Independent prototype · simulated data",
    href: "/projects/route-and-margin",
    visual: "route",
  },
  {
    id: "bakery",
    keywords: "website web design ordering app campaign email preorder",
    priority: 7,
    demo: "/bakery/order/",
    title: "Cotton & Crumb",
    kinds: ["Websites", "Campaigns"],
    summary:
      "A social post and welcome email leading into a working bakery preorder demo.",
    basis: "Independent design and build · fictional business",
    href: "/cotton-and-crumb",
    visual: "bakery",
  },
  {
    id: "olist",
    keywords: "python analytics dashboard Power BI ecommerce",
    priority: 3,
    title: "Olist, revisited",
    kinds: ["Data"],
    summary:
      "When deliveries came late, what people bought and where they live, in 98,582 orders.",
    basis:
      "Independent Python rebuild · our MSc team cleaned 98,582 orders and built the original Power BI report",
    href: "/olist-reconstruction",
    visual: "olist",
  },
  {
    id: "trust",
    keywords: "research survey customer SPSS statistics dissertation",
    priority: 1,
    title: "Personalisation, trust & loyalty",
    kinds: ["Research"],
    summary:
      "What 139 UK shoppers told me about personalisation, trust and loyalty.",
    basis: "Individual MSc dissertation · 139 responses",
    href: "/dissertation",
    visual: "trust",
  },
  {
    id: "planner",
    keywords: "technicians simulation app route planning prototype",
    priority: 8,
    demo: "/demos/MobileRoutePlanner.html",
    title: "Mobile Route Planner",
    kinds: ["Apps"],
    summary:
      "Put a technician’s visits in a better order, or share them out again, and see what changes.",
    basis: "Independent prototype · illustrative public demo",
    href: "/projects/mobile-route-planner",
    visual: "planner",
  },
  {
    id: "loan",
    keywords: "regression SPSS MSc analysis",
    title: "Loan affordability",
    kinds: ["Data"],
    summary:
      "What a loan to income model can and cannot tell a lender.",
    basis: "Four person MSc team · public data",
    href: "/credit-risk",
    visual: "loans",
  },
  {
    id: "mailchimp",
    keywords: "marketing content strategy",
    title: "Mailchimp campaign",
    kinds: ["Campaigns"],
    summary:
      "My team’s idea for explaining Mailchimp to small businesses: a tower of wooden blocks.",
    basis: "Team coursework · proposed campaign",
    href: "/bcu#mailchimp",
    visual: "campaign",
  },
  {
    id: "churn",
    keywords: "SAS enterprise miner predictive modelling",
    title: "Gym membership churn",
    kinds: ["Data"],
    summary: "Three models, one question: which gym members might leave?",
    basis: "Individual MSc coursework · validation results",
    href: "/churn",
    visual: "churn",
  },
  {
    id: "nandos",
    keywords: "observation research",
    title: "Nando’s customer research",
    kinds: ["Research"],
    summary: "We watched customers in three Nando’s restaurants and ran a survey.",
    basis: "Team research coursework",
    href: "/bcu#nandos",
    visual: "research",
  },
  {
    id: "sql",
    keywords: "SQL merchant database process data management relational",
    title: "Data management",
    kinds: ["Data"],
    summary: "From missing data to a proposed relational database.",
    basis: "Four person MSc team · design prototype",
    href: "/sql",
    visual: "data",
  },
  {
    id: "decisions",
    keywords: "excel simulation modelling",
    title: "Decision modelling",
    kinds: ["Data"],
    summary:
      "Which store setup should we recommend? We tested the margins first.",
    basis: "Four person MSc team · assessed model",
    href: "/decisions",
    visual: "decision",
  },
  {
    id: "peaky",
    keywords: "social strategy",
    title: "Peaky Blinders campaign",
    kinds: ["Campaigns", "Research"],
    summary:
      "How do you bring new viewers to a final series? Our team’s proposal.",
    basis: "Four person team · campaign proposal",
    href: "/bcu#peaky-blinders",
    visual: "peaky",
  },
  {
    id: "powerbi",
    keywords: "power bi dax dashboard data",
    title: "Ecommerce reporting",
    kinds: ["Data"],
    summary: "Eight tables, one Power BI report on deliveries, sellers and reviews.",
    basis: "Four person MSc team · Olist data",
    href: "/powerbi",
    visual: "powerbi",
  },
  {
    id: "flock",
    keywords: "research community",
    title: "Flock Together",
    kinds: ["Research", "Campaigns"],
    summary: "Research into nature, community and audience needs.",
    basis: "Team coursework · credited research role",
    href: "/bcu#flock-together",
    visual: "nature",
  },
  {
    id: "service",
    keywords: "python pandas restaurant data",
    title: "Restaurant service mix",
    kinds: ["Data"],
    summary: "Do lunch and dinner bills differ? I compared 244 of them in Python.",
    basis: "Independent analysis · public sample data",
    href: "/service-mix",
    visual: "service",
  },
];

// Work that no university set.
export const outsideUniversity = (p: PortfolioProject) =>
  !((p.basis.includes("MSc") && !p.basis.startsWith("Independent")) || /coursework|proposal/.test(p.basis));

export function matches(p: PortfolioProject, q: string) {
  return q
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((term) =>
      [p.title, p.summary, p.basis, p.keywords, ...p.kinds, ...p.kinds.map((kind) => alsoCalled[kind]), p.id]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
}
export const highlights = portfolioProjects
  .filter((p) => p.priority)
  .sort((a, b) => a.priority! - b.priority!);
