import type { CSSProperties } from "react";
import { NextCase } from "@/components/case-opening";
import { NativeLink as Link } from "@/components/native-link";
import { OriginalProjectFigures } from "@/components/original-project-figures";
import { PageFooter } from "@/components/page-footer";
import { Steps } from "@/components/scenes";
import { Said } from "@/components/said";
import { SiteHeader } from "@/components/site-header";
import { Spot } from "@/components/spot";
import { Stage } from "@/components/stage";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata(
  "MSc dissertation",
  "Method, results and limits from Daniel Christopher’s MSc dissertation on AI personalisation, customer trust and loyalty.",
  "/dissertation/",
);

const workflow = [
  ["Question", "Define the relationship and the proposed mediating role of trust."],
  ["Collect", "Qualtrics survey of eligible UK online shoppers with consent and ethics controls."],
  ["Prepare", "Eligibility, completeness, duplicate, range and labelling checks across 45 variables."],
  ["Validate", "Reliability, KMO, Bartlett’s test and exploratory factor analysis."],
  ["Model", "Correlation, HC3 robust regression and 10,000 sample bootstrap mediation."],
  ["Interpret", "Translate associations into trust centred recommendations and visible limits."],
];
const results = [
  ["Personalisation and trust correlation", "r = .591 · p < .001"],
  ["Trust model, personalisation coefficient", "R² = .349 · B = .575"],
  ["Joint loyalty model, trust coefficient", "B = .526 · p < .001"],
  ["Joint loyalty model, personalisation direct coefficient", "B = .048 · p = .552"],
  ["Indirect effect through trust", ".303 · 95% CI [.199, .422]"],
];
const standards = [
  [
    "Data quality",
    "Consent, eligibility, completeness, range and duplicate checks; raw export preserved; locked SPSS dataset and cleaned CSV cross checked.",
  ],
  [
    "Reproducibility",
    "Structured variable labels, reproducible SPSS syntax and Python used only for two documented figures.",
  ],
  [
    "Privacy",
    "Raw participant data is not public. The portfolio reports aggregate methods and findings without exposing individual responses.",
  ],
  [
    "What it cannot say",
    "Cross sectional convenience and snowball sampling supports association, not causation or population wide representation.",
  ],
];
// Places a value on the figure's scale, which runs from 0 to .6.
const at = (value: number) => (value / 0.6) * 100 + "%";

export default function DissertationPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Stage />
      <SiteHeader />
      <main id="main-content" className="fx study" data-project="trust">
        <section className="follow room" data-project="trust" data-scene="">
          <Steps>
            <header data-step="" data-act="0" data-turn="-0.45">
              <h1>Do shoppers stay for personalisation, or for trust?</h1>
              <p>
                My MSc dissertation. I designed a survey, collected 139 eligible
                responses from UK online shoppers and analysed them on my own.
              </p>
              <p>
                The short answer: the link to loyalty ran through trust. A
                survey cannot prove cause and effect.
              </p>
              <div className="ways">
                <a href="#research-recommendation" className="act">
                  What I would do
                </a>
                <a href="#research-results" className="read">
                  All the results
                </a>
              </div>
            </header>
            <section data-step="" data-act="1" data-turn="-0.15" aria-labelledby="ask-title">
              <h2 id="ask-title">139 people, one careful question</h2>
              <p>
                Does trust statistically mediate the association between
                perceived AI driven personalisation and customer loyalty?
              </p>
              <p>
                Every bead in the tray is one complete response, collected through Qualtrics on 7 and 8 August 2026.
              </p>
            </section>
            <section data-step="" data-act="0" data-turn="-0.8" aria-labelledby="first-title">
              <h2 id="first-title">Personalisation and trust rise together</h2>
              <p className="big">.591</p>
              <p>
                That is the correlation between them. On its own, how
                personalised a shop felt accounted for 34.9% of the variation in
                how much people trusted it.
              </p>
            </section>
            <section data-step="" data-act="0" data-turn="0.35" aria-labelledby="second-title">
              <h2 id="second-title">Add trust, and the direct link fades</h2>
              <p>
                With both in the loyalty model, trust still mattered. The direct
                personalisation effect was close to zero and not statistically
                significant.
              </p>
              <figure className="forest">
                <dl>
                  {(
                    [
                      ["Trust to loyalty", 0.526],
                      ["Through trust", 0.303, 0.199, 0.422],
                      ["Personalisation to loyalty, direct", 0.048],
                    ] as [string, number, number?, number?][]
                  ).map(([name, value, low, high]) => (
                    <div key={name} data-low={low ? "" : undefined}>
                      <dt>{name}</dt>
                      <dd>{value.toFixed(3).slice(1)}</dd>
                      <i
                        aria-hidden="true"
                        style={
                          {
                            "--at": at(value),
                            "--low": at(low ?? value),
                            "--high": at((high ?? value) - (low ?? value)),
                          } as CSSProperties
                        }
                      />
                    </div>
                  ))}
                </dl>
                <figcaption>
                  Unstandardised coefficients on a scale from 0 to .6. The bar
                  shows the 95% bootstrap interval, .199 to .422, for the
                  indirect effect.
                </figcaption>
              </figure>
            </section>
          </Steps>
          <Spot shape="trust" turn={-0.45} first />
        </section>

        <Said wide who="Dissertation supervisor">When the direct link between personalisation and loyalty faded once trust was accounted for, he reported that plainly rather than stretching the findings.</Said>

        <section className="advice" aria-labelledby="research-recommendation">
          <div>
            <h2 id="research-recommendation">Explain why a product is recommended</h2>
            <p>
              Start with a short “Why am I seeing this?” explanation and an easy
              way to change recommendations. Try it with a small group first,
              then measure trust and actual repeat purchases before rolling it
              out.
            </p>
            <p>
              If trust does not move in that test, I would stop there rather
              than spend more on personalisation. My survey shows a link, not a
              cause.
            </p>
            <Link href="/work/customer-intelligence" className="read">
              View the business case
            </Link>
          </div>
          <figure className="mock">
            <div>
              <strong>Recommended for you</strong>
              <span>Merino crew socks</span>
              <details open>
                <summary>Why am I seeing this?</summary>
                <p>You bought walking boots in March.</p>
                <label>
                  <input type="checkbox" defaultChecked /> Use my purchases for
                  recommendations
                </label>
              </details>
            </div>
            <figcaption>
              A sketch of the recommendation with a made up product. It was not
              part of the study.
            </figcaption>
          </figure>
        </section>

        <section className="evidence" aria-labelledby="research-results">
          <h2 id="research-results">All the results</h2>
          <p>
            The pattern was consistent with an indirect, trust mediated
            association, although the cross sectional design does not establish
            causation.
          </p>
          <table>
            <thead>
              <tr>
                <th scope="col">Test</th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {results.map(([test, result]) => (
                <tr key={test}>
                  <th scope="row">{test}</th>
                  <td>{result}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <OriginalProjectFigures slug="customer-intelligence" />
        </section>

        <section className="method" aria-labelledby="method-title">
          <h2 id="method-title">How I did it</h2>
          <ol>
            {workflow.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <dl>
            {standards.map(([title, body]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
          <a
            className="read"
            href="https://github.com/danielcchristopher/danielcchristopher.github.io/blob/main/docs/Dissertation%20Research%20Brief.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read the one page research brief
          </a>
        </section>
        <NextCase href="/first-commute" />
      </main>
      <PageFooter />
    </>
  );
}
