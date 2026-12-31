# Daniel Christopher

Campaigns, websites, apps, research and data work, in English and German.

**[See the portfolio](https://danielcchristopher.github.io/)** | [CV](https://danielcchristopher.github.io/cv/) | [LinkedIn](https://www.linkedin.com/in/daniel-christopher-3a42a0254/) | [Contact](https://danielcchristopher.github.io/contact/)

I'm looking for analyst, marketing and operations roles in Manchester or remote, and I'm available immediately. I have an MSc in Business Analytics (Merit) and a BA (Hons) in Digital Marketing (2:1). German is my native language.

## Start here

| Project | What it is | Whose work |
| --- | --- | --- |
| [Olist, revisited](https://danielcchristopher.github.io/olist-reconstruction/) | When deliveries came late and what people bought, in 98,582 orders | My own Python rebuild. Our MSc team of four cleaned the orders and built the original Power BI report |
| [First Commute](https://danielcchristopher.github.io/first-commute/) | Two social ads, an email and a mobile booking demo | My own campaign for a fictional cycling studio |
| [Personalisation, trust and loyalty](https://danielcchristopher.github.io/dissertation/) | A survey of 139 UK shoppers, analysed in SPSS | My MSc dissertation |
| [Murmuration, reimagined](https://danielcchristopher.github.io/murmuration-redesign/) | A website for credit unions, with separate ways in for staff and members | My own redesign, not affiliated with Murmuration |
| [Route & Margin](https://danielcchristopher.github.io/projects/route-and-margin/) | Four ways to cover deliveries when a vehicle breaks down, and what each one earns | My own prototype, using simulated data |
| [Spiegelruh](https://danielcchristopher.github.io/spiegelruh/) | A creator launch written in German | My own campaign for a fictional brand, using sample data |

[See all projects](https://danielcchristopher.github.io/work/)

## Code and calculations

- [Olist rebuild](projects/olist-reconstruction): the Python that produces the dashboard figures, with tests
- [Restaurant service mix](projects/restaurant-service-analysis): 244 restaurant bills compared in Python, with tests
- [Route & Margin](projects/route-and-margin): checks on the prototype's calculations
- [Mobile Route Planner](projects/mobile-route-planner): how the planner compares routes, and its limits

## How the site is built

Next.js, React, TypeScript and Three.js, exported as a static site and hosted on GitHub Pages.

To run it you need Node.js 22.13 or later:

```bash
npm install
npm run dev
```

Before publishing, `npm run check` runs the linter, the type check and a full build. Every push to `main` deploys the site.
