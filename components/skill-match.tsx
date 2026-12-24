'use client';

import { useId, useMemo, useState } from 'react';
import { NativeLink } from '@/components/native-link';

type Proof = { title: string; detail: string; ownership: string; href: string };
type Skill = { id: string; label: string; keywords: string[]; proof: Proof[] };

/** Every proof point below is taken from the published case studies and CV. */
const skills: Skill[] = [
  {
    id: 'campaigns',
    label: 'Campaigns & copywriting',
    keywords: ['marketing', 'campaign', 'copywriter', 'copywriting', 'social media', 'newsletter', 'advertising', 'ads', 'content plan', 'content marketing', 'email marketing'],
    proof: [
      { title: 'First Commute', detail: 'Two ads, one booking page and a plan to compare them.', ownership: 'Own project, fictional studio', href: '/first-commute' },
      { title: 'Cotton & Crumb', detail: 'Social post, welcome email and preorder journey.', ownership: 'Own project, fictional bakery', href: '/cotton-and-crumb' },
    ],
  },
  {
    id: 'websites',
    label: 'Websites & apps',
    keywords: ['web design', 'web designer', 'web developer', 'websites', 'landing page', 'typescript', 'next.js', 'front end', 'frontend', 'prototype', 'ux'],
    proof: [
      { title: 'Murmuration, reimagined', detail: 'Separate paths for credit unions and their members.', ownership: 'Independent redesign, unaffiliated', href: '/murmuration-redesign' },
      { title: 'Route & Margin', detail: 'The better delivery plan changes with the quote.', ownership: 'Independent simulation', href: '/projects/route-and-margin' },
    ],
  },
  {
    id: 'german',
    label: 'German',
    keywords: ['german', 'deutsch', 'translation', 'translator', 'bilingual'],
    proof: [{ title: 'Spiegelruh', detail: 'A creator campaign, pitched and scripted in German.', ownership: 'Own project, fictional brand', href: '/spiegelruh' }],
  },
  {
    id: 'shifts',
    label: 'Security & guests',
    keywords: ['security officer', 'sia', 'cctv', 'access control', 'incident report', 'hospitality', 'guest', 'customer service'],
    proof: [
      { title: 'Security Officer', detail: 'Constant Security Services, October 2025 to now.', ownership: 'SIA licensed', href: '/profile#experience' },
      { title: 'Hospitality Host', detail: 'Matchday suites at Old Trafford.', ownership: 'Manchester United', href: '/profile#experience' },
    ],
  },
  {
    id: 'sql',
    label: 'SQL',
    keywords: ['sql', 'database', 'queries', 'query', 'relational', 'data model', 'schema', 't-sql', 'postgres', 'mysql', 'bigquery', 'snowflake'],
    proof: [
      { title: 'Data management', detail: 'Normalised six table schema with primary and foreign keys, plus seven queries using joins, window functions and aggregation.', ownership: 'Four person team', href: '/sql' },
      { title: 'HackerRank SQL (Basic)', detail: 'Certified 2025.', ownership: 'Certification', href: '/profile#hackerrank' },
    ],
  },
  {
    id: 'powerbi',
    label: 'Power BI & DAX',
    keywords: ['power bi', 'powerbi', 'dax', 'power query', 'dashboard', 'dashboards', 'tableau', 'bi', 'business intelligence', 'visualisation', 'visualization', 'reporting'],
    proof: [
      { title: 'Ecommerce reporting', detail: 'Eight linked tables and 98,582 orders cleaned and modelled in Power Query, with DAX measures and report pages.', ownership: 'MSc team project', href: '/powerbi' },
      { title: 'Olist, revisited', detail: 'Interactive dashboard built from the cleaned workbook of 98,582 orders.', ownership: 'Independent follow on', href: '/olist-reconstruction' },
    ],
  },
  {
    id: 'excel',
    label: 'Excel & modelling',
    keywords: ['excel', 'spreadsheet', 'spreadsheets', 'pivot', 'vlookup', 'xlookup', 'scenario', 'forecast', 'forecasting', 'optimisation', 'optimization', 'solver'],
    proof: [
      { title: 'Decision modelling', detail: 'Management dashboard with 60 to 70% margin scenarios and optimisation behind a location recommendation.', ownership: 'Four person team', href: '/decisions' },
    ],
  },
  {
    id: 'python',
    label: 'Python',
    keywords: ['python', 'pandas', 'numpy', 'jupyter', 'scripting', 'automation', 'programming'],
    proof: [
      { title: 'Restaurant service mix', detail: 'Runnable Pandas analysis with automated data checks and exported results.', ownership: 'Independent project', href: '/service-mix' },
      { title: 'Olist dashboard', detail: 'Python rebuild script with tests that produces the dashboard data.', ownership: 'Independent follow on', href: '/olist-reconstruction' },
    ],
  },
  {
    id: 'stats',
    label: 'Statistics & regression',
    keywords: ['statistic', 'statistics', 'statistical', 'regression', 'spss', 'hypothesis', 'significance', 'correlation', 'quantitative', 'econometric', 'modelling', 'modeling'],
    proof: [
      { title: 'Loan affordability', detail: '12 predictor regression on 44,986 loan records (R² .617) with full diagnostics, plus an interactive what if model.', ownership: 'Four person team', href: '/credit-risk' },
      { title: 'Personalisation, trust & loyalty dissertation', detail: 'Reliability testing, factor analysis, robust regression and bootstrapped mediation in reproducible SPSS syntax.', ownership: 'Individual', href: '/research-case' },
    ],
  },
  {
    id: 'ml',
    label: 'Predictive modelling',
    keywords: ['machine learning', 'predictive', 'classification', 'churn', 'sas', 'propensity', 'scoring', 'forecasting model', 'statistical model'],
    proof: [
      { title: 'Gym membership churn', detail: 'Three churn classifiers compared on 4,000 members; the neural network reached 95.6% validation accuracy.', ownership: 'Individual', href: '/churn' },
    ],
  },
  {
    id: 'risk',
    label: 'Credit & risk',
    keywords: ['credit', 'risk analyst', 'risk analysis', 'risk model', 'lending', 'loan', 'affordability', 'financial services', 'banking', 'finance', 'financial', 'arrears', 'collections', 'fraud'],
    proof: [
      { title: 'Loan affordability', detail: 'Found that credit score and interest rate were not significant once loan size and income were included.', ownership: 'Four person team', href: '/credit-risk' },
    ],
  },
  {
    id: 'quality',
    label: 'Data quality',
    keywords: ['data quality', 'cleansing', 'data cleaning', 'data accuracy', 'data validation', 'data integrity', 'data governance', 'reconciliation', 'etl'],
    proof: [
      { title: 'Data management', detail: 'Audited 1,000 merchant records: delivery fees missing for 99.7% and ratings for 58.2%.', ownership: 'Four person team', href: '/sql' },
      { title: 'Ecommerce reporting', detail: 'Fixed nulls, duplicates, orphaned keys and impossible delivery dates before reporting.', ownership: 'MSc team project', href: '/powerbi' },
      { title: 'Loan affordability', detail: 'Flagged implausible records, such as 100 years of work experience for a 35 year old.', ownership: 'Four person team', href: '/credit-risk' },
    ],
  },
  {
    id: 'performance',
    label: 'KPIs & performance',
    keywords: ['analyst', 'analytics', 'data analysis', 'kpi', 'performance report', 'performance data', 'campaign performance', 'metrics', 'mi', 'management information', 'insight', 'insights', 'trend', 'trends', 'variance'],
    proof: [
      { title: 'Ecommerce reporting', detail: 'Report pages on delivery, sellers and customer satisfaction.', ownership: 'MSc team project', href: '/powerbi' },
      { title: 'Olist, revisited', detail: 'Monthly orders, late delivery rates and category and state breakdowns.', ownership: 'Independent follow on', href: '/olist-reconstruction' },
    ],
  },
  {
    id: 'stakeholders',
    label: 'Stakeholder communication',
    keywords: ['stakeholder', 'stakeholders', 'communication', 'communicate', 'presentation', 'presenting', 'non-technical', 'storytelling', 'business partner', 'collaborate', 'collaboration', 'collaborative'],
    proof: [
      { title: 'Gym membership churn', detail: 'Kept the decision tree alongside the best model so flags could be explained to nontechnical stakeholders.', ownership: 'Individual', href: '/churn' },
      { title: 'Ecommerce reporting', detail: 'Presented the dashboard in a 15 minute group talk.', ownership: 'MSc team project', href: '/powerbi' },
    ],
  },
  {
    id: 'research',
    label: 'Research & customer insight',
    keywords: ['survey', 'research', 'customer insight', 'consumer', 'segmentation', 'qualtrics', 'market research', 'user research'],
    proof: [
      { title: 'Personalisation, trust & loyalty dissertation', detail: 'Ethically approved survey of 139 UK online shoppers on personalisation, trust and loyalty.', ownership: 'Individual', href: '/research-case' },
      { title: 'BCU marketing projects', detail: 'Audience research and campaign planning for brands including Nando’s and Mailchimp.', ownership: 'Undergraduate', href: '/bcu' },
    ],
  },
  {
    id: 'digital',
    label: 'Digital analytics',
    keywords: ['ga4', 'google analytics', 'digital marketing', 'marketing', 'campaign', 'a/b', 'ab test', 'seo', 'crm', 'ecommerce', 'e-commerce'],
    proof: [
      { title: 'Profile and credentials', detail: 'Google Analytics (GA4), Google Data Analytics Professional Certificate and DMI Digital Marketing Associate.', ownership: 'Certifications', href: '/profile' },
      { title: 'BCU marketing projects', detail: 'Campaign, content and measurement planning from the BA in Digital Marketing.', ownership: 'Undergraduate', href: '/bcu' },
    ],
  },
];

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
// Whole words with common endings, so 'credit' skips 'accredited' and 'excel' skips 'excellent'.
const patterns = skills.map((skill) =>
  new RegExp(`(?:^|[^a-z0-9])(?:${skill.keywords.map(escapeRegExp).join('|')})(?:s|es|ing|ed)?(?![a-z0-9])`));

function matchSkills(text: string) {
  // To excel at something is not the spreadsheet.
  const haystack = ` ${text.toLowerCase().replace(/\s+/g, ' ').replace(/\bexcel (at|in|as|within)\b/g, '')} `;
  return skills.filter((_, index) => patterns[index].test(haystack));
}

export function SkillMatch() {
  const id = useId();
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<string>('campaigns');
  const matched = useMemo(() => (text.trim().length > 20 ? matchSkills(text) : null), [text]);
  const shown = matched ?? skills.filter((skill) => skill.id === picked);

  return (
    <div className="skill-match">
      <label className="skill-match__paste" htmlFor={`${id}-jd`}>
        <span>Paste a job description (it stays in your browser)</span>
        <textarea
          id={`${id}-jd`}
          rows={4}
          value={text}
          placeholder="e.g. We’re looking for someone to plan campaigns, write in English and German, build landing pages and report on the results…"
          onChange={(event) => setText(event.target.value)}
        />
      </label>

      {matched ? (
        <p className="skill-match__summary" aria-live="polite">
          {matched.length
            ? `This role asks for ${matched.length} of the ${skills.length} things I can show.`
            : 'I found no match yet. Try pasting the whole advert, or pick a kind of work above.'}
          {text && (
            <button type="button" onClick={() => setText('')}>Clear</button>
          )}
        </p>
      ) : (
        <div className="skill-match__chips" role="group" aria-label="Choose a skill">
          {skills.map((skill) => (
            <button key={skill.id} type="button" aria-pressed={picked === skill.id} onClick={() => setPicked(skill.id)}>
              {skill.label}
            </button>
          ))}
        </div>
      )}

      <div className="skill-match__results">
        {shown.map((skill) => (
          <section key={skill.id} className="skill-match__skill" aria-label={skill.label}>
            <h3>{skill.label}</h3>
            <ul>
              {skill.proof.map((item) => (
                <li key={item.title + item.detail}>
                  <NativeLink href={item.href}>{item.title}</NativeLink>
                  <p>{item.detail}</p>
                  <small>{item.ownership}</small>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
