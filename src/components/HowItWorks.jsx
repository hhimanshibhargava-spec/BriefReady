import { HowItWorksDoodles } from './FreelanceDoodles.jsx'

const STEPS = [
  {
    number: '01',
    title: 'Enter request',
    description:
      'Paste a client email, chat thread, or meeting notes—or attach PDFs and screenshots.',
  },
  {
    number: '02',
    title: 'AI analysis',
    description:
      'The backend sends the content to Google Gemini with strict rules to avoid guessing.',
  },
  {
    number: '03',
    title: 'Extract information',
    description:
      'Key details are extracted across 11 core project topics from project goals to responsibilities.',
  },
  {
    number: '04',
    title: 'Classify requirements',
    description:
      'Every point is separated into Confirmed, Unclear, or Missing—never blending assumptions into facts.',
  },
  {
    number: '05',
    title: 'Verify evidence',
    description:
      'Deterministic backend code checks each quote verbatim against its source before approving Confirmed items.',
  },
  {
    number: '06',
    title: 'Generate questions',
    description:
      'High, medium, and low priority clarification questions are drafted for every gap or contradiction.',
  },
  {
    number: '07',
    title: 'Draft brief',
    description:
      'An 11-section project brief and checklist are assembled strictly from verified requirements.',
  },
  {
    number: '08',
    title: 'Human review',
    description:
      'Edit questions, brief sections, and checklist items in a split-screen workspace saved to local history.',
  },
  {
    number: '09',
    title: 'Copy or export',
    description:
      'Copy the verified brief, clarification questions, or complete analysis ready to send back to your client.',
  },
]

function HowItWorks() {
  return (
    <section id="how-it-works" className="how-section" aria-labelledby="how-heading">
      <div className="container">
        <div className="how-intro-row">
          <div className="section-intro">
            <span className="section-eyebrow">Nine-stage workflow</span>
            <h2 id="how-heading" className="section-heading">
              How it works
            </h2>
            <p className="section-subtext">
              BriefReady doesn&apos;t guess what the client wants. It identifies what the client
              actually said, what remains unclear, and what must be confirmed before work begins.
            </p>
          </div>
          <HowItWorksDoodles />
        </div>

        <div className="how-steps-grid">
          {STEPS.map((step) => (
            <article key={step.number} className="how-step">
              <span className="step-number">{step.number}</span>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
