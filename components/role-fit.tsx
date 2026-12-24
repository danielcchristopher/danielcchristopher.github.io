'use client';

import { useState } from 'react';
import { NativeLink } from '@/components/native-link';

const roles = [
  {
    id: 'performance',
    label: 'Performance & risk',
    headline: 'How much variation in the loan data could our model explain?',
    strengths: ['Data auditing', 'Regression and diagnostics', 'KPI reporting'],
    evidence: [
      {
        name: 'Loan affordability',
        detail: '44,986 loan records, multiple regression (R² .617)',
        ownership: 'Four person team',
        href: '/credit-risk',
      },
      {
        name: 'Ecommerce reporting',
        detail: 'Nine table Power BI model with DAX measures',
        ownership: 'MSc team project',
        href: '/powerbi',
      },
    ],
  },
  {
    id: 'business',
    label: 'Business analysis',
    headline: 'What happens to the plan when the margin changes?',
    strengths: ['Problem framing', 'Scenario modelling', 'Stakeholder ready recommendations'],
    evidence: [
      {
        name: 'Decision modelling',
        detail: 'Dashboard, 60 to 70% margin scenarios and optimisation',
        ownership: 'Four person team',
        href: '/decisions',
      },
      {
        name: 'Data management',
        detail: 'Business process, DFD, ERD and SQL prototype',
        ownership: 'Four person team',
        href: '/sql',
      },
    ],
  },
  {
    id: 'data',
    label: 'Data analytics',
    headline: 'How did three models compare on gym membership churn?',
    strengths: ['Data quality', 'Statistical analysis', 'Model validation'],
    evidence: [
      {
        name: 'Personalisation, trust & loyalty',
        detail: 'Survey quality, regression and mediation analysis',
        ownership: 'Individual work',
        href: '/research-case',
      },
      {
        name: 'Gym membership churn',
        detail: 'Three classifiers compared on 4,000 records',
        ownership: 'Individual work',
        href: '/churn',
      },
    ],
  },
  {
    id: 'insight',
    label: 'Customer & CRM',
    headline: 'What links personalisation, trust and loyalty?',
    strengths: ['Customer research', 'Survey design', 'Insight communication'],
    evidence: [
      {
        name: 'Personalisation, trust & loyalty',
        detail: 'AI personalisation, trust and loyalty research',
        ownership: 'Individual dissertation',
        href: '/research-case',
      },
      {
        name: 'Digital marketing foundation',
        detail: '2:1 BA (Hons), GA4 and customer research foundations',
        ownership: 'Profile evidence',
        href: '/profile#marketing-foundation',
      },
    ],
  },
  {
    id: 'marketing',
    label: 'Digital marketing',
    headline: 'How could a game of Jenga explain Mailchimp?',
    strengths: ['Audience research', 'Content strategy', 'Campaign planning'],
    evidence: [
      {
        name: 'Digital Marketing BA',
        detail: 'Market research, campaign methods, content and strategy',
        ownership: '2:1 degree foundation',
        href: '/profile#marketing-foundation',
      },
      {
        name: 'Mailchimp campaign concept',
        detail: 'Audience research, customer journeys and creative planning',
        ownership: 'Team coursework',
        href: '/bcu#mailchimp',
      },
    ],
  },
  {
    id: 'technology',
    label: 'Digital & AI',
    headline: 'When is a prediction useful enough to act on?',
    strengths: ['Technology evaluation', 'Model literacy', 'Responsible adoption'],
    evidence: [
      {
        name: 'Shopify transformation',
        detail: 'Cloud scaling, merchant capability and responsible platform change',
        ownership: 'Individual analysis',
        href: '/work#shopify-transformation',
      },
      {
        name: 'Gym membership churn',
        detail: 'Three classifiers compared with validation led interpretation',
        ownership: 'Individual project',
        href: '/churn',
      },
    ],
  },
];

export function RoleFit() {
  const [activeId, setActiveId] = useState(roles[0].id);
  const active = roles.find((role) => role.id === activeId) ?? roles[0];

  return (
    <section className="role-fit" id="role-fit" aria-labelledby="role-fit-title">
      <div className="shell role-fit-heading" data-reveal>
        <h2 id="role-fit-title">Projects by role</h2>
      </div>

      <div className="shell role-fit-shell" data-reveal>
        <div className="role-fit-tabs" role="group" aria-label="Choose a role">
          {roles.map((role, index) => (
            <button
              type="button"
              id={`role-tab-${role.id}`}
              aria-controls="role-fit-panel"
              aria-pressed={active.id === role.id}
              className={active.id === role.id ? 'active' : undefined}
              onClick={() => setActiveId(role.id)}
              key={role.id}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              {role.label}
            </button>
          ))}
        </div>

        <article
          className="role-fit-panel"
          id="role-fit-panel"
          role="region"
          aria-labelledby={`role-tab-${active.id}`}
          data-role={active.id}
          aria-live="polite"
        >
          <div className="role-fit-intro">
            <span>{active.label}</span>
            <h3>{active.headline}</h3>
          </div>

          <div className="role-strengths" aria-label="Relevant strengths">
            {active.strengths.map((strength, index) => (
              <div key={strength}><span>0{index + 1}</span><strong>{strength}</strong></div>
            ))}
          </div>

          <div className="role-evidence">
            <p>Related projects</p>
            {active.evidence.map((item) => (
              <NativeLink href={item.href} key={`${active.id}-${item.name}`}>
                <div><strong>{item.name}</strong><span>{item.detail}</span></div>
                <small>{item.ownership}</small>
              </NativeLink>
            ))}
          </div>

        </article>
      </div>
    </section>
  );
}
