import { useEffect, useRef } from 'react';
import { additionalQuotes } from './pilotFeedbackQuotes';

const featuredQuotes = [
  'I was evaluated as having 3/5 for social intelligence, and I originally was surprised to have gotten that score. However, when completing the micro-activity, I realized that the lower skill score might be true. Sometimes I am tentative about giving news the receiver would perceive as ‘bad,’ which can lead to unclear communication. I found the activity helpful because it made me confront that and realize that clear communication is the most important part of delivering news and making a plan in the face of changes.',
  'When I worked on the micro-skill activity, the AI tool quoted certain phrases and advised on what I could say differently. It also let me ‘re-do’ my answers for certain questions to ensure I fully understood the scenario before moving on.',
  'The feedback helped me think of new ways to phrase my sentences to address the issues at hand without seeming confrontational.',
  'Every time I thought I had a solution, another problem was added.',
  'This simple structure makes it much easier to be firm without losing respect and making people feel respected/heard.',
];

const themes = [
  ['Specific feedback made it easier to try again.', 'Students valued seeing which words they could change and getting another chance to say what they meant.'],
  ['Practice brought everyday habits into view.', 'Students noticed when they softened difficult news, asked leading questions or tried to keep everyone happy at the expense of making a clear decision.'],
  ['The dilemmas felt like work.', 'New complications forced students to weigh competing priorities and consider who might be affected by their decisions down the line.'],
];

export function PilotFeedback() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.location.hash === '#student-feedback') section.current?.scrollIntoView();
  }, []);

  return (
    <section ref={section} id="student-feedback" aria-labelledby="student-feedback-heading" className="scroll-mt-8 bg-indigo-50/60 border-y border-indigo-100">
      <div className="max-w-6xl mx-auto px-6 py-16 sm:py-24">
        <h2 id="student-feedback-heading" className="text-3xl sm:text-4xl font-bold tracking-tight max-w-3xl">
          What students said after trying Leadership Skill Builder
        </h2>
        <p className="mt-5 text-gray-700 leading-relaxed max-w-3xl">
          We received 40 written responses from students who tried Leadership Skill Builder in{' '}
          <em>Foundations of Leadership</em>, a course in the Human and Organizational Leadership Development
          (HOLD) programme at the University of North Carolina at Chapel Hill’s School of Education.
          Students worked through a leadership dilemma, received feedback and then practised a specific micro-skill with a tutor.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-6">
          {featuredQuotes.map((quote, index) => (
            <blockquote
              key={quote}
              className={`rounded-2xl border border-indigo-100 bg-white p-5 sm:p-7 text-gray-800 leading-relaxed ${index < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}`}
            >
              <p>“{quote}”</p>
            </blockquote>
          ))}
        </div>
        <h3 className="mt-10 text-xl font-semibold tracking-tight">What came through in the feedback</h3>
        <ul className="mt-4 max-w-3xl list-disc space-y-3 pl-5 text-gray-700 leading-relaxed">
          {themes.map(([heading, description]) => (
            <li key={heading}><strong>{heading}</strong> {description}</li>
          ))}
        </ul>
        <details className="mt-8 rounded-2xl border border-indigo-100 bg-white">
          <summary className="cursor-pointer rounded-2xl px-5 py-4 font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-indigo-600 sm:px-7">
            See more student quotes
          </summary>
          <div className="grid gap-x-8 gap-y-5 border-t border-indigo-100 px-5 py-6 sm:px-7 lg:grid-cols-2">
            {additionalQuotes.map(quote => (
              <blockquote key={quote} className="border-l-2 border-indigo-200 pl-4 text-gray-700 leading-relaxed">
                <p>“{quote}”</p>
              </blockquote>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
