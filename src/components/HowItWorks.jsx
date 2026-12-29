const STEPS = [
  {
    number: '01',
    title: 'Paste the raw message',
    description:
      'Drop in an email, voice note transcript, or scattered chat thread just as the client sent it.',
  },
  {
    number: '02',
    title: 'Spot what is clear and what is not',
    description:
      'Separate confirmed requirements from vague assumptions, missing assets, and open scope decisions.',
  },
  {
    number: '03',
    title: 'Ask the right questions first',
    description:
      'Walk into your kickoff call with a concise list of clarifying questions before quoting or building.',
  },
]

function HowItWorks() {
  return (
    <section id="how-it-works" className="how-section" aria-labelledby="how-heading">
      <div className="container how-inner">
        <h2 id="how-heading" className="how-heading">
          How it works
        </h2>

        <div className="how-steps">
          {STEPS.map((step) => (
            <div key={step.number} className="how-step">
              <span className="step-number">{step.number}</span>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
