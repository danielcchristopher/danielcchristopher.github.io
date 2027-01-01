/** One piece of evidence. `why` is what it should tell somebody who is hiring. */
type Proof = { name: string; detail: string; why: string; whose: string; href: string; picture?: string; /** A film from the gym instead of the picture, on the page for that job. */ clip?: "set" | "bench" };
export type Job = {
  kind: string;
  label: string;
  question: string;
  skills: string;
  /** Follows "For". */
  job: string;
  /** The first screen says this, with the second part in colour. */
  claim: [string, string];
  proofs: [Proof, Proof, Proof];
  facts: [string, string][];
};

const marketing: [string, string] = ["Degree", "BA (Hons) Digital Marketing, 2:1"],
  analytics: [string, string] = ["Degree", "MSc Business Analytics, Merit"],
  based: [string, string] = ["Based in", "Manchester, with full UK right to work and a full UK driving licence"];

const firstCommute = { name: "First Commute", whose: "Own project, fictional studio", href: "/first-commute", picture: "first-commute" },
  bakery = { name: "Cotton & Crumb", whose: "Own project, fictional bakery", href: "/cotton-and-crumb", picture: "bakery" },
  spiegelruh = { name: "Spiegelruh", whose: "Own project, fictional brand", href: "/spiegelruh", picture: "spiegelruh" };

// The same eight kinds of work as the band on the first screen. Each has a question it answers, a page for whoever is hiring, and three places to look.
export const jobs: Job[] = [
  {
    kind: "campaigns",
    label: "Campaigns",
    question: "How could a game of Jenga explain Mailchimp?",
    skills: "Audience research, campaign planning, and writing in English and German.",
    job: "marketing jobs",
    claim: ["I plan campaigns people can follow from the ad to the", "booking."],
    proofs: [
      { ...firstCommute, detail: "Two ads, one booking page and a plan to compare them", why: "Two ads for apprentices who rarely cycle to work. Each link carries its own tag, so you could tell which ad starts a booking." },
      { ...spiegelruh, detail: "A launch with three invented creators, written in German", why: "Three invented creators, one mirror, all in German. A sample report decides who gets a second brief." },
      {
        name: "Mailchimp campaign concept",
        detail: "Audience research, customer journeys and creative planning",
        why: "My team used a tower of wooden blocks to explain Mailchimp to small businesses, with personas, customer journeys and a test plan.",
        whose: "Team coursework",
        href: "/bcu#mailchimp",
        picture: "mailchimp",
      },
    ],
    facts: [["Tools", "GA4, HubSpot CRM, Mailchimp, Google Ads (basic) and Canva"], ["Training", "DMI Certified Digital Marketing Associate, HubSpot Content Marketing and Google Analytics (GA4)"], marketing, based],
  },
  {
    kind: "websites",
    label: "Websites",
    question: "Can one website serve staff and members?",
    skills: "Page structure, copy, and working demos you can click through.",
    job: "website jobs",
    claim: ["I make websites that show people where to go", "next."],
    proofs: [
      {
        name: "Murmuration, reimagined",
        detail: "Separate paths for credit unions and their members",
        why: "Staff choosing software and members looking for their credit union each get their own way in. Automated accessibility checks pass on all eight pages.",
        whose: "Independent redesign, unaffiliated",
        href: "/murmuration-redesign",
        picture: "murmuration",
      },
      { ...bakery, detail: "Social post, welcome email and preorder journey", why: "Pick a bake, a day and a 30 minute slot. The ordering works by keyboard too, and 171 automated tests cover its rules. No money changes hands." },
      { ...firstCommute, detail: "A booking journey made for a phone", why: "The ads lead to a booking journey made for a phone. You can try a sample booking yourself." },
    ],
    facts: [["Tools", "Next.js, React, TypeScript, Shopify and Canva"], ["Languages", "English and German"], marketing, based],
  },
  {
    kind: "apps",
    label: "Apps",
    question: "What happens to the plan when a quote changes?",
    skills: "Problem framing, scenario modelling and working prototypes.",
    job: "app and product jobs",
    claim: ["I turn a hard decision into something you can", "try."],
    proofs: [
      {
        name: "Route & Margin",
        detail: "The better delivery plan changes with the quote",
        why: "A vehicle breaks down. Hire a carrier, or send the spare? I compared four plans for 26 deliveries, on time first. The answer flips at a quote of £304.38, and you can try both sides.",
        whose: "Independent prototype, simulated data",
        href: "/projects/route-and-margin",
        picture: "route",
      },
      {
        name: "Mobile Route Planner",
        detail: "Changes the order of a day of visits, with made up stops",
        why: "Put a technician’s visits in a better order, or share them out again, and see what changes.",
        whose: "Independent prototype, made up data",
        href: "/projects/mobile-route-planner",
        picture: "planner",
      },
      { ...bakery, detail: "A preorder demo from the brand to the receipt", why: "Choose a bake, pick a slot and get a receipt. I took it from the brand to the ordering rules." },
    ],
    facts: [["Tools", "Next.js, React, TypeScript, SQL and Python (Pandas)"], analytics, based],
  },
  {
    kind: "research",
    label: "Research",
    question: "What links personalisation, trust and loyalty?",
    skills: "Survey design, observation, regression and mediation analysis.",
    job: "research jobs",
    claim: ["I ask people, then tell you what the answers can", "prove."],
    proofs: [
      {
        name: "Personalisation, trust & loyalty",
        detail: "Survey of 139 UK online shoppers",
        why: "139 UK shoppers answered my survey. The link to loyalty ran through trust, and I say plainly what a survey cannot prove.",
        whose: "Individual dissertation",
        href: "/dissertation",
        picture: "trust",
      },
      {
        name: "Nando’s customer research",
        detail: "Observation, surveys and secondary research",
        why: "We watched customers in three restaurants, ran a survey and read what was already known.",
        whose: "Team coursework",
        href: "/bcu#nandos",
        picture: "dining",
      },
      {
        name: "Flock Together",
        detail: "Nature, community and audience needs",
        why: "My credited role was research. Our team surveyed 37 people and researched BTO, RSPB and Black2Nature.",
        whose: "Team coursework",
        href: "/bcu#flock-together",
        picture: "community",
      },
    ],
    facts: [["Tools", "Qualtrics, SPSS, Excel and Python (Pandas)"], ["Methods", "Survey design, observation, regression and mediation analysis"], analytics, based],
  },
  {
    kind: "data",
    label: "Data",
    question: "How did three models compare on gym membership churn?",
    skills: "Data auditing, SQL, SPSS, SAS, Python and Power BI.",
    job: "data jobs",
    claim: ["I check the numbers, then say what they", "mean."],
    proofs: [
      {
        name: "Olist, revisited",
        detail: "Late deliveries in 98,582 orders, rebuilt in Python",
        why: "In March 2018, 21.4% of deliveries came late, against 8.1% overall. I rebuilt our team’s analysis in Python to find out when and where.",
        whose: "Independent rebuild of an MSc team project",
        href: "/olist-reconstruction",
        picture: "orders",
      },
      {
        name: "Gym membership churn",
        detail: "Three classifiers compared on 4,000 records",
        why: "I compared three models. The best was right for 95.6% of the members I held back for checking, against 73.5% for guessing that nobody leaves.",
        whose: "Individual work",
        href: "/churn",
        picture: "churn",
      },
      {
        name: "Loan affordability",
        detail: "44,986 loan records, multiple regression (R² .617)",
        why: "A strong score I would not trust with a decision, because the ratio is built from the same numbers that predict it.",
        whose: "Four person team",
        href: "/credit-risk",
        picture: "loans",
      },
    ],
    facts: [["Tools", "SQL, Python (Pandas), Power BI, Excel, SPSS and SAS Enterprise Miner"], ["Also", "A six table database design with seven SQL queries, and a Power BI report on 98,582 orders, both in a team"], ["Training", "Google Data Analytics Professional Certificate and HackerRank SQL (Basic)"], analytics, based],
  },
  {
    kind: "german",
    label: "German",
    question: "How do you launch a mirror that does not exist?",
    skills: "German is my first language. I wrote the pitch and the video script in it.",
    job: "German speaking jobs",
    claim: ["Deutsch ist meine Muttersprache.", "I write in both."],
    proofs: [
      { ...spiegelruh, detail: "A creator campaign, pitched and scripted in German", why: "A launch written in German from the first line: the product page, the creators, a video script and an email." },
      { name: "My story in German", detail: "The journey on my About page, in both languages", why: "Press “Auf Deutsch lesen” on my About page, and my journey from Germany to Manchester is there in German.", whose: "My own words", href: "/profile", picture: "rail" },
      { name: "An email and a report", detail: "Business writing in German", why: "The email offers a creator paid work, and the report says what to test next. The creator and the numbers are invented.", whose: "Own project, fictional brand", href: "/spiegelruh#spiegelruh-email" },
    ],
    facts: [["Languages", "German, my first language, and English"], ["Written in German", "A product page, an email, a brief, a 25 second video script and a report"], marketing, based],
  },
  {
    kind: "shifts",
    label: "Shift work",
    question: "How does the next shift know what happened?",
    skills: "Access control, CCTV, reports, daily logs and looking after guests.",
    job: "security and hospitality jobs",
    claim: ["I stay calm, look after people and write it", "down."],
    proofs: [
      {
        name: "Security Officer",
        detail: "Constant Security Services, October 2025 to now",
        why: "I work at sites across Greater Manchester, often alone. I control access, watch the CCTV and help staff, students and visitors. Then I write the report for the next shift.",
        whose: "SIA licensed",
        href: "/profile#experience",
        picture: "torch",
      },
      { name: "Hospitality Host", detail: "Manchester United, August 2023 to February 2024", why: "I looked after guests in the matchday suites at Old Trafford, as part of the floor team.", whose: "Old Trafford", href: "/profile#experience" },
      { name: "Food Production Operative", detail: "Greggs, August 2023 to December 2024", why: "I worked shifts, picking and packing bread accurately.", whose: "Through an agency", href: "/profile#experience" },
    ],
    facts: [["Licence", "SIA licensed"], ["Used to", "Access control, CCTV, reports, daily logs and looking after guests"], ["Languages", "English and German"], based],
  },
  {
    kind: "camera",
    label: "On camera",
    question: "What do seven years in the gym look like?",
    skills: "Training clips, and the odd skit.",
    job: "jobs on camera",
    claim: ["Put me in front of a camera and I get on with", "it."],
    proofs: [
      { name: "On set for a skit", detail: "Skits in the gym", why: "Now and then I make a skit in the gym. This is me on set for one.", whose: "I write, act and produce", href: "/profile#training", picture: "set", clip: "set" },
      { name: "The gym", detail: "Clips from training", why: "Clips from normal sessions: a bench press, an overhead press and a quiet minute in between.", whose: "My own", href: "/profile#training", picture: "gym", clip: "bench" },
      { ...spiegelruh, detail: "A video script in German", why: "I write for the camera too. This campaign has a video script in German." },
    ],
    facts: [["Training", "Over seven years in the gym, with HYROX and Fighting Fit"], ["Languages", "English and German"], based],
  },
];
