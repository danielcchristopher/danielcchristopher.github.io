import {Chapters} from "@/components/chapters";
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
            <p className="portfolio-eyebrow">About</p>
            <h1 className="portfolio-title">
              I’m <em>Daniel.</em>
            </h1>
            <p className="about-lead">
              I write campaigns in English and German, build digital tools and study how people make decisions.
            </p>
            <p>
              For Spiegelruh, I wrote a pitch and a video script in my first language. For my master’s dissertation, I asked 139 UK shoppers how they felt about personalisation and trust.
            </p>
            <div className="portfolio-inline-actions">
              <NativeLink href="/work" className="portfolio-button">
                Explore my projects ↗
              </NativeLink>
              <NativeLink href="/cv" className="portfolio-text-link">
                View CV ↗
              </NativeLink>
            </div>
            <ul className="about-facts">
              <li>Manchester, UK</li>
              <li>Native German speaker</li>
              <li>Full UK right to work</li>
            </ul>
          </div>
          <figure>
            <picture className="editorial-portrait">
              <source type="image/webp" srcSet={`${publicPath("/daniel-portrait-small.webp")} 192w, ${publicPath("/daniel-portrait-medium.webp")} 320w, ${publicPath("/daniel-portrait.webp")} 1000w`} sizes="(max-width: 760px) 280px, 490px" />
              <Image
                src={publicPath("/daniel-portrait.webp")}
                alt="Daniel Christopher wearing a black suit on a staircase"
                width={1000}
                height={1500}
                sizes="(max-width: 760px) 280px, 490px"
                loading="eager"
              />
            </picture>
            <figcaption>Daniel Christopher · Manchester</figcaption>
          </figure>
        </section>
        <Chapters/><section className="shell about-education" id="education">
          <h2>Education.</h2>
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
                See the marketing projects ↗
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
                See the research and analysis ↗
              </NativeLink>
            </article>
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
                  <span>Joined in October 2025</span>
                  <h3>Security Officer</h3>
                  <p>
                    At Constant Security Services in Manchester I recorded incidents and wrote handover notes for the next shift.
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
                <li>HackerRank SQL (Basic)</li>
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
            <h2>Have a project or opportunity in mind?</h2>
            <NativeLink href="/contact" className="portfolio-button">
              Get in touch ↗
            </NativeLink>
          </div>
        </section>
      </main>
      <PageFooter />
    </>
  );
}
