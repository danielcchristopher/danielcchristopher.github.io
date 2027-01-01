export type Fact = readonly [word: string, text: string, href: string];
// Everything I have worked on: the word burnt into a block, what it was, and where to check it.
// The gold block comes first and carries no word. The even places face the visitor at the start.
export const facts: Fact[] = [
  ["GOLD", "You found the gold one. I am available immediately, if you are hiring.", "/contact"],
  ["NANDO’S", "My team watched and surveyed customers for a research project.", "/bcu#nandos"],
  ["MAILCHIMP", "My team explained a Mailchimp idea with a tower like this one.", "/bcu#mailchimp"],
  ["PEAKY", "My team’s campaign proposal for Peaky Blinders, built on a digital audit.", "/bcu#peaky-blinders"],
  ["BREAD", "I made up a bakery and built the page where you reserve a loaf.", "/cotton-and-crumb"],
  ["FLOCK", "Research into nature and community for the Flock Together campaign.", "/bcu#flock-together"],
  ["MIRROR", "Spiegelruh is a mirror that does not exist. The German launch for it does.", "/spiegelruh"],
  ["£304.38", "£304.38 is the carrier quote where the better delivery plan changes. I built the simulation.", "/projects/route-and-margin"],
  ["SURVEY", "139 UK shoppers told me how they feel about personalisation and trust.", "/dissertation"],
  ["SAS", "Three models that predict which gym members might leave.", "/churn"],
  ["SQL", "Six tables and seven queries, designed with three classmates.", "/sql"],
  ["SPSS", "Regression on 44,986 loan records, in a team of four.", "/credit-risk"],
  ["SKITS", "Now and then I make a skit in the gym. There is a clip of me on set for one.", "/profile#training"],
  ["MARGINS", "My team tested margins and store plans before recommending one.", "/decisions"],
  ["TWO ADS", "Two ads for one cycling workshop, so a test compares only the idea.", "/first-commute"],
  ["BILLS", "I compared 244 lunch and dinner bills from a public sample, in Python.", "/service-mix"],
  ["PYTHON", "I rebuilt our delivery analysis in Python, so anyone can explore it.", "/olist-reconstruction"],
  ["DEUTSCH", "German is my first language. I lived in Germany until 2017.", "/profile#journey"],
  ["POWER BI", "My team cleaned 98,582 orders for a Power BI report.", "/powerbi"],
  ["APP", "A route planner for mobile technicians, with made up visits.", "/projects/mobile-route-planner"],
  ["GREGGS", "I picked and packed bread at Greggs, on shifts.", "/profile#experience"],
  ["SECURITY", "I am a security officer. I write the report, so the next shift knows what happened.", "/profile#experience"],
  ["OLD TRAFFORD", "I looked after guests in the hospitality suites at Old Trafford on match days.", "/profile#experience"],
  ["WEBSITE", "A website for credit union software, redesigned with two ways in.", "/murmuration-redesign"],
];
