export type ProjectCategory =
  | "Digital builds"
  | "Marketing"
  | "Research and analysis";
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
  featured?: boolean;
};

export const portfolioProjects: PortfolioProject[] = [
  {
    id: "murmuration",
    title: "Murmuration, reimagined",
    category: "Digital builds",
    alsoIn: "Marketing",
    summary: "A redesign concept that gives credit union staff and members their own clear path from the first screen.",
    basis: "Independent redesign concept · real company, not affiliated",
    href: "/murmuration-redesign",
    visual: "murmuration",
  },
  {
    id: "first-commute",
    title: "First Commute",
    category: "Marketing",
    summary: "Two social ads, an email and a mobile booking demo for a beginner cycling workshop.",
    basis: "Independent campaign concept · fictional cycling studio",
    href: "/first-commute",
    visual: "first-commute",
  },
  {
    id: "spiegelruh",
    title: "Spiegelruh",
    category: "Marketing",
    summary: "A German creator launch with original copy and a sample attribution report.",
    basis: "Independent launch concept · fictional brand and synthetic data",
    href: "/spiegelruh",
    visual: "spiegelruh",
  },
  {
    id: "route",
    title: "Route & Margin",
    category: "Digital builds",
    summary:
      "From a vehicle fault to recovered deliveries and customer contribution.",
    basis: "Independent prototype · simulated data",
    href: "/projects/route-and-margin",
    visual: "route",
    featured: true,
  },
  {
    id: "bakery",
    title: "Cotton & Crumb",
    category: "Digital builds",
    alsoIn: "Marketing",
    summary: "A social post and welcome email leading into a working bakery preorder demo.",
    basis: "Independent design and build · fictional business",
    href: "/cotton-and-crumb",
    visual: "bakery",
    featured: true,
  },
  {
    id: "olist",
    title: "Olist, revisited",
    category: "Research and analysis",
    summary: "Explore delivery timing, product categories and customer geography.",
    basis: "Independent Python rebuild · our MSc team cleaned 98,582 orders and built the original Power BI report",
    href: "/olist-reconstruction",
    visual: "olist",
  },
  {
    id: "trust",
    title: "Personalisation, trust & loyalty",
    category: "Research and analysis",
    alsoIn: "Marketing",
    summary: "Customer insight on what UK shoppers’ responses suggest about trust and loyalty.",
    basis: "Individual MSc dissertation · 139 responses",
    href: "/dissertation",
    visual: "trust",
    featured: true,
  },
  {
    id: "mailchimp",
    title: "Mailchimp campaign concept",
    category: "Marketing",
    summary:
      "Audience research translated into a Jenga inspired content campaign.",
    basis: "Team coursework · proposed campaign",
    href: "/bcu#mailchimp",
    visual: "campaign",
    featured: true,
  },
  {
    id: "planner",
    title: "Mobile Route Planner",
    category: "Digital builds",
    summary:
      "Compare visit sequences, territories and the distribution of work.",
    basis: "Independent prototype · illustrative public demo",
    href: "/projects/mobile-route-planner",
    visual: "planner",
    featured: true,
  },
  {
    id: "loan",
    title: "Loan affordability",
    category: "Research and analysis",
    summary:
      "Examining a loan to income model and the limits of its interpretation.",
    basis: "Four person MSc team · public data",
    href: "/credit-risk",
    visual: "loans",
    featured: true,
  },
  {
    id: "flock",
    title: "Flock Together",
    category: "Marketing",
    summary: "Research into nature, community and audience needs.",
    basis: "Team coursework · credited research role",
    href: "/bcu#flock-together",
    visual: "nature",
  },
  {
    id: "nandos",
    title: "Nando’s customer research",
    category: "Marketing",
    summary: "Combining observation, surveys and secondary research.",
    basis: "Academic research coursework",
    href: "/bcu#nandos",
    visual: "research",
  },
  {
    id: "peaky",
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
    title: "Data management",
    category: "Research and analysis",
    summary: "From missing data to a proposed relational database.",
    basis: "Four person MSc team · design prototype",
    href: "/sql",
    visual: "data",
  },
  {
    id: "churn",
    title: "Gym membership churn",
    category: "Research and analysis",
    summary: "Comparing three models before choosing a retention approach.",
    basis: "Individual MSc coursework · validation results",
    href: "/churn",
    visual: "churn",
  },
  {
    id: "decisions",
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
    title: "Ecommerce reporting",
    category: "Research and analysis",
    summary: "Power BI reporting across delivery, sellers and satisfaction.",
    basis: "Four person MSc team · Olist data",
    href: "/powerbi",
    visual: "powerbi",
  },
  {
    id: "service",
    title: "Restaurant service mix",
    category: "Research and analysis",
    summary: "A reproducible Python exploration of example restaurant bills.",
    basis: "Independent analysis · public sample data",
    href: "/service-mix",
    visual: "service",
  },
];
