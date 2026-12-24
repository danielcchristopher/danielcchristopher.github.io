import {Chapters} from "@/components/chapters";
import { GymClip } from "@/components/gym-clip";
import { Sculpture } from "@/components/sculpture";
import Image from "next/image";
import { SkillMatch } from "@/components/skill-match";
import { RoleFit } from "@/components/role-fit";
import { bcuModules } from "@/lib/bcu-projects";
import { pageMetadata } from "@/lib/page-metadata";
import { publicPath } from "@/lib/paths";
import { NativeLink } from "@/components/native-link";
import { PageFooter } from "@/components/page-footer";
import { SiteHeader } from "@/components/site-header";
export const metadata = pageMetadata(
  "About",
  "Meet Daniel Christopher: a Manchester based graduate with a background in Digital Marketing, Business Analytics and independent digital projects.",
  "/profile/",
);
export default function ProfilePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="about-page">
        <section className="shell about-opening" id="about">
          <div>
            <h1 className="portfolio-title">
              I’m <em>Daniel.</em>
            </h1>
            <p className="about-lead">
              I write campaigns in English and German, build digital tools and study how people make decisions.
            </p>
            <p>
              For Spiegelruh, a fictional brand, I wrote a pitch and a video script in my first language. For my master’s dissertation, I asked 139 UK shoppers how they felt about personalisation and trust.
            </p>
            <div className="portfolio-inline-actions">
              <NativeLink href="/work" className="portfolio-button">
                Explore my projects
              </NativeLink>
              <NativeLink href="/cv" className="portfolio-text-link">
                View CV
              </NativeLink>
            </div>
            <ul className="about-facts">
              <li>Manchester, UK</li>
              <li>Native German speaker</li>
              <li>Full UK right to work</li>
            </ul>
          </div>
          <figure>
            <Image
              src={publicPath("/photos/stairs-760.webp")}
              alt="Daniel Christopher with arms crossed on a staircase, looking at the camera"
              width={760}
              height={1140}
              loading="eager"
              fetchPriority="high"
            />
          </figure>
        </section>
        <Chapters/><section className="shell about-education" id="education">
          <h2>Education</h2>
          <div className="about-education-grid">
            <article id="marketing-foundation">
              <p className="portfolio-eyebrow">
                Birmingham City University · 2022 to 2024
              </p>
              <h3>BA (Hons) Digital Marketing</h3>
              <strong>2:1</strong>
              <p>
                Audience research, campaign planning, content strategy and
                digital measurement.
              </p>
              <NativeLink
                href="/work?interest=marketing#projects"
                className="portfolio-text-link"
              >
                See the marketing projects
              </NativeLink>
            </article>
            <article>
              <p className="portfolio-eyebrow">
                Manchester Metropolitan University · 2025 to 2026
              </p>
              <h3>MSc Business Analytics</h3>
              <strong>Merit</strong>
              <p>
                Research,
                statistics, data management and decision modelling.
              </p>
              <NativeLink
                href="/work?interest=research#projects"
                className="portfolio-text-link"
              >
                See the research and analysis
              </NativeLink>
            </article>
          </div>
        </section>
        <section className="training" id="training" aria-labelledby="training-title">
          <Image
            src={publicPath("/photos/gym-1449.webp")}
            alt="Daniel Christopher in a black training top, one fist raised, under a yellow Front Line Fit sign"
            width={1449}
            height={1146}
            sizes="(max-width: 860px) 100vw, 60vw"
          />
          <div className="training-words">
            <h2 id="training-title">Over seven years in the gym.</h2>
            <p>
              The gym is a big part of my life. HYROX, Fighting Fit, or just a
              normal session. Here’s what it taught me.
            </p>
          </div>
          <dl>
            <div>
              <dt>Patience</dt>
              <dd>Nothing happens in a week. You keep turning up anyway, and one day it shows. I’m fine with work that takes a while.</dd>
              <dd><GymClip name="think" /></dd>
            </div>
            <div>
              <dt>Long term dopamine</dt>
              <dd>Quick wins are nice, but they wear off. I’d rather put the work in now and feel good about it later.</dd>
              <dd><GymClip name="bench" /></dd>
            </div>
            <div>
              <dt>Skills first</dt>
              <dd>Get the movement right, then add the weight. I pick up new tools the same way: basics first, harder stuff after.</dd>
              <dd><GymClip name="press" /></dd>
            </div>
          </dl>
          <div className="training-set">
            <GymClip name="set" />
            <p>
              I do skits in the gym too, and this is me on set for one. Call it
              the soft launch of my modelling career.
            </p>
          </div>
        </section>
        <section className="shell about-detail">
          <details className="portfolio-disclosure" id="background" open>
            <summary>
              <span>
                <strong>My story and experience</strong>
                <small>
                  Germany, Manchester and the route into my projects
                </small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <div className="about-timeline" id="journey">
                <article>
                  <span>2004 to 2017</span>
                  <h3>Growing up in Germany</h3>
                  <p>
                    German is my first language. I moved to the UK in 2017.
                  </p>
                </article>
                <article>
                  <span>2017 to 2022</span>
                  <h3>School and college in Manchester</h3>
                  <p>
                    St Peter’s RC High School, followed by two years at Xaverian
                    College.
                  </p>
                </article>
                <article>
                  <span>2022 to 2026</span>
                  <h3>Marketing, then analytics</h3>
                  <p>
                    My university team proposed a campaign concept for Mailchimp. In Manchester I designed my own survey on customer trust.
                  </p>
                </article>
                <article id="experience">
                  <span>October 2025 to now</span>
                  <h3>Security Officer</h3>
                  <p>
                    I work for Constant Security Services at sites across Greater Manchester. I record incidents and write handover notes for the next shift.
                  </p>
                </article>
              </div>
              <p id="milestones">
                I also maintain my German through regular language practice,
                with more than 600 consecutive Duolingo days recorded in
                September 2026.
              </p>
            </div>
          </details>
          <details className="portfolio-disclosure" id="toolkit">
            <summary>
              <span>
                <strong>Tools, modules and training</strong>
                <small>Marketing, research, data and digital development</small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <div className="about-tool-grid">
                <div>
                  <h3>Digital and marketing</h3>
                  <p>
                    Next.js, React, TypeScript, audience research, content planning,
                    GA4, HubSpot CRM, Mailchimp, Google Ads (basic), Shopify and Canva.
                  </p>
                </div>
                <div>
                  <h3>Research and analysis</h3>
                  <p>
                    SPSS, Qualtrics, SAS Enterprise Miner, SQL, Excel, Power BI,
                    Python (Pandas) and Microsoft Office.
                  </p>
                </div>
              </div>
              <h3>Training and certifications</h3>
              <ul>
                <li>Google Data Analytics Professional Certificate</li>
                <li>Google Analytics (GA4)</li>
                <li id="hackerrank">HackerRank SQL (Basic)</li>
                <li>DMI Certified Digital Marketing Associate</li>
                <li>HubSpot Content Marketing</li>
              </ul>
              <h3>Digital Marketing modules</h3>
              <ul className="bcu-modules">
                {bcuModules.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </details>
          <details className="portfolio-disclosure">
            <summary>
              <span>
                <strong>Skills and project evidence</strong>
                <small>Explore relevant roles or match a job description</small>
              </span>
              <span aria-hidden="true">+</span>
            </summary>
            <div>
              <RoleFit />
              <section id="skills-match">
                <h3>Match a role to the evidence.</h3>
                <p>
                  This tool matches words in a job description to portfolio
                  examples. It is a guide to relevant work, not a hiring
                  assessment.
                </p>
                <SkillMatch />
              </section>
            </div>
          </details>
          <div className="about-closing" id="profile-contact">
            <div className="monogram-stand">
              <Sculpture />
            </div>
          </div>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
