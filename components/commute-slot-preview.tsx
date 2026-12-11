"use client";

import { useEffect, useRef, useState } from "react";
import { NativeLink } from "@/components/native-link";

const sessions = [
  { day: "Thursday", time: "6 pm", finish: "6:25 pm" },
  { day: "Saturday", time: "10 am", finish: "10:25 am" },
] as const;
const steps = ["Choose a time", "Review", "Confirmation"] as const;
const preparation = "Bring a route idea or a question about your commute. You can come without a bike.";

export function CommuteSlotPreview() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [step, setStep] = useState(0);
  const session = sessions[selectedIndex];
  const heading = useRef<HTMLHeadingElement>(null);
  const times = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    if (step === 0) {
      times.current?.querySelectorAll("button")[selectedIndex]?.focus();
    } else {
      heading.current?.focus();
    }
  }, [selectedIndex, step]);

  function advance(next: number) {
    moved.current = true;
    setStep(next);
  }

  return (
    <div className="gable-booking">
      <ol className="gable-progress" aria-label="Booking progress">
        {steps.map((label, index) => (
          <li key={label} aria-current={step === index ? "step" : undefined}>
            <span aria-hidden="true">{index < step ? "✓" : index + 1}</span> {label}
          </li>
        ))}
      </ol>
      {step === 0 ? (
        <div className="gable-time-picker" ref={times}>
          <h3>Available workshop times</h3>
          <p>25 minutes at Gable Cycle Studio, Manchester</p>
          <div className="gable-times">
            {sessions.map(({ day, time }, index) => (
              <button className="gable-slot" type="button" key={day} onClick={() => {
                setSelectedIndex(index);
                advance(1);
              }}>
                <span><strong>{day}</strong><span>{time}</span></span>
                <span aria-hidden="true">→</span>
              </button>
            ))}
          </div>
          <noscript><style>{".gable-times{display:none}"}</style><p>Enable JavaScript to try the sample booking.</p></noscript>
        </div>
      ) : (
        <section className="gable-ticket" key={step} data-step={step} aria-labelledby="gable-booking-title">
          <p className="first-commute-demo-kicker">First Commute · Beginner workshop</p>
          <h3 id="gable-booking-title" ref={heading} tabIndex={-1}>
            {step === 1 ? "Review your sample booking" : "Sample booking confirmed"}
          </h3>
          <p className="gable-ticket-time">{session.day} · {session.time} to {session.finish}</p>
          <p>Gable Cycle Studio, Manchester</p>
          {step === 1 ? (
            <>
              <p className="gable-preview-note">Confirm to see what the attendee receives.</p>
              <button className="first-commute-demo-button" type="button" onClick={() => advance(2)}>Confirm sample booking</button>
            </>
          ) : (
            <>
              <div className="gable-ticket-details">
                <strong>What happens next</strong>
                <p>In the campaign, the rider gets an email with the time, where to meet and what to bring.</p>
              </div>
              <details className="gable-email">
                <summary>Open the sample confirmation email</summary>
                <div>
                  <p><strong>From</strong> Gable Cycle Studio</p>
                  <p><strong>Subject</strong> You’re in for First Commute</p>
                  <p>Meet us at the studio reception five minutes before {session.time} on {session.day}. {preparation}</p>
                </div>
              </details>
              <p className="gable-preview-note">No place was reserved and no email was sent.</p>
            </>
          )}
          <div className="gable-booking-actions">
            <button className="gable-text-button" type="button" onClick={() => advance(0)}>← Choose a different time</button>
            {step === 2 && <NativeLink className="first-commute-demo-back" href="/first-commute#social-ads">Back to the campaign ↗</NativeLink>}
          </div>
        </section>
      )}
    </div>
  );
}
