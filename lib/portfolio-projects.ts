export type ProjectCategory =
  "Digital builds" | "Marketing" | "Research and analysis";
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
  category: ProjectCategory;
  alsoIn?: ProjectCategory;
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
    priority: 1,
    demo: "/murmuration/",
    title: "Murmuration, reimagined",
    category: "Digital builds",
    alsoIn: "Marketing",
    summary:
      "Two ways into a credit union website, one for staff and one for members.",
    basis: "Independent redesign · unaffiliated",
    href: "/murmuration-redesign",
    visual: "murmuration",
  },
  {
    id: "first-commute",
    keywords: "workshop booking campaign email ads",
    priority: 6,
    demo: "/first-commute/demo/",
    title: "First Commute",
    category: "Marketing",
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
    priority: 3,
    demo: "/spiegelruh/#spiegelruh-hero",
    title: "Spiegelruh",
    category: "Marketing",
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
    priority: 2,
    demo: "/demos/RouteAndMargin.html",
    title: "Route & Margin",
    category: "Digital builds",
    summary:
      "From a vehicle fault to recovered deliveries and customer contribution.",
    basis: "Independent prototype · simulated data",
    href: "/projects/route-and-margin",
    visual: "route",
  },
  {
    id: "bakery",
    keywords: "website web design ordering app campaign email preorder",
    priority: 5,
    demo: "/bakery/order/",
    title: "Cotton & Crumb",
    category: "Digital builds",
    alsoIn: "Marketing",
    summary:
      "A social post and welcome email leading into a working bakery preorder demo.",
    basis: "Independent design and build · fictional business",
    href: "/cotton-and-crumb",
    visual: "bakery",
  },
  {
    id: "olist",
    keywords: "python analytics dashboard Power BI ecommerce",
    priority: 4,
    demo: "/olist-reconstruction/#olist-findings-title",
    title: "Olist, revisited",
    category: "Research and analysis",
    summary:
      "Explore delivery timing, product categories and customer geography.",
    basis:
      "Independent Python rebuild · our MSc team cleaned 98,582 orders and built the original Power BI report",
    href: "/olist-reconstruction",
    visual: "olist",
  },
  {
    id: "trust",
    keywords: "research survey customer SPSS statistics dissertation",
    priority: 7,
    title: "Personalisation, trust & loyalty",
    category: "Research and analysis",
    alsoIn: "Marketing",
    summary:
      "Customer insight on what UK shoppers’ responses suggest about trust and loyalty.",
    basis: "Individual MSc dissertation · 139 responses",
    href: "/dissertation",
    visual: "trust",
  },
  {
    id: "mailchimp",
    keywords: "marketing content strategy",
    title: "Mailchimp campaign",
    category: "Marketing",
    summary:
      "Audience research translated into a Jenga inspired content campaign.",
    basis: "Team coursework · proposed campaign",
    href: "/bcu#mailchimp",
    visual: "campaign",
  },
  {
    id: "planner",
    keywords: "technicians simulation app route planning prototype",
    priority: 8,
    demo: "/projects/mobile-route-planner/#planning-demo",
    title: "Mobile Route Planner",
    category: "Digital builds",
    summary:
      "Compare visit sequences, territories and the distribution of work.",
    basis: "Independent prototype · illustrative public demo",
    href: "/projects/mobile-route-planner",
    visual: "planner",
  },
  {
    id: "loan",
    keywords: "regression SPSS MSc analysis",
    title: "Loan affordability",
    category: "Research and analysis",
    summary:
      "Examining a loan to income model and the limits of its interpretation.",
    basis: "Four person MSc team · public data",
    href: "/credit-risk",
    visual: "loans",
  },
  {
    id: "flock",
    keywords: "research community",
    title: "Flock Together",
    category: "Marketing",
    summary: "Research into nature, community and audience needs.",
    basis: "Team coursework · credited research role",
    href: "/bcu#flock-together",
    visual: "nature",
  },
  {
    id: "nandos",
    keywords: "observation research",
    title: "Nando’s customer research",
    category: "Marketing",
    summary: "Combining observation, surveys and secondary research.",
    basis: "Academic research coursework",
    href: "/bcu#nandos",
    visual: "research",
  },
  {
    id: "peaky",
    keywords: "social strategy",
    title: "Peaky Blinders campaign",
    category: "Marketing",
    summary:
      "Audience insight and a digital audit shaping a proposed campaign.",
    basis: "Four person team · campaign proposal",
    href: "/bcu#peaky-blinders",
    visual: "peaky",
  },
  {
    id: "sql",
    keywords: "SQL merchant database process data management relational",
    title: "Data management",
    category: "Research and analysis",
    summary: "From missing data to a proposed relational database.",
    basis: "Four person MSc team · design prototype",
    href: "/sql",
    visual: "data",
  },
  {
    id: "churn",
    keywords: "SAS enterprise miner predictive modelling",
    title: "Gym membership churn",
    category: "Research and analysis",
    summary: "Comparing three models before choosing a retention approach.",
    basis: "Individual MSc coursework · validation results",
    href: "/churn",
    visual: "churn",
  },
  {
    id: "decisions",
    keywords: "excel simulation modelling",
    title: "Decision modelling",
    category: "Research and analysis",
    summary:
      "Testing margins and store configurations before recommending a choice.",
    basis: "Four person MSc team · assessed model",
    href: "/decisions",
    visual: "decision",
  },
  {
    id: "powerbi",
    keywords: "power bi dax dashboard data",
    title: "Ecommerce reporting",
    category: "Research and analysis",
    summary: "Power BI reporting across delivery, sellers and satisfaction.",
    basis: "Four person MSc team · Olist data",
    href: "/powerbi",
    visual: "powerbi",
  },
  {
    id: "service",
    keywords: "python pandas restaurant data",
    title: "Restaurant service mix",
    category: "Research and analysis",
    summary: "A reproducible Python exploration of example restaurant bills.",
    basis: "Independent analysis · public sample data",
    href: "/service-mix",
    visual: "service",
  },
];

export function matches(p: PortfolioProject, q: string) {
  return q
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((term) =>
      [p.title, p.summary, p.basis, p.keywords, p.category, p.alsoIn, p.id]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
}
export const highlights = portfolioProjects
  .filter((p) => p.priority)
  .sort((a, b) => a.priority! - b.priority!);
