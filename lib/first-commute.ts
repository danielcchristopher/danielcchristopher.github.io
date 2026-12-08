export const demoPath = "/first-commute/demo/";

export const socialAds = [
  {
    id: "first_ride",
    format: "Instagram Story",
    label: "Instagram Stories · the first ride",
    copy: "Thinking about cycling to work? Bring a route you’re considering to Gable’s beginner workshop and leave with a plan for your first ride.",
    cta: "See how it works",
  },
  {
    id: "questions",
    format: "Instagram feed",
    label: "Instagram feed · the practical checklist",
    copy: "Where can I lock up? What goes in my work bag? We’ll walk through the practical bits before your first ride to work.",
    cta: "Explore workshop sessions",
  },
] as const;

export function firstCommuteAdLink(variant: (typeof socialAds)[number]["id"]) {
  return `${demoPath}?utm_source=instagram&utm_medium=paid_social&utm_campaign=first_commute&utm_content=${variant}`;
}
