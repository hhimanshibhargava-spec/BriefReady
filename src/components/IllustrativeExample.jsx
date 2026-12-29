function IllustrativeExample({ onTryExample }) {
  const sampleText =
    'I want a modern website for my jewellery business. It should look attractive, showcase my products and launch quickly. I also want customers to contact me.'

  return (
    <section id="example" className="example-section" aria-labelledby="example-heading">
      <div className="container">
        <div className="section-intro">
          <span className="section-eyebrow is-clay">
            Illustrative static example — not live AI output
          </span>
          <h2 id="example-heading" className="section-heading">
            What a verified breakdown looks like
          </h2>
          <p className="section-subtext">
            Here is how BriefReady separates verified statements from vague requests and missing
            scope details before you quote a project.
          </p>
        </div>

        <div className="example-showcase">
          <div className="example-source-bar">
            <div>
              <span className="example-meta-label">Sample client message</span>
              <blockquote className="example-quote">“{sampleText}”</blockquote>
            </div>
            <button
              type="button"
              className="btn-example"
              onClick={() => onTryExample(sampleText)}
            >
              Load into editor
            </button>
          </div>

          <div className="example-columns">
            <div className="example-col">
              <h3 className="example-col-title is-confirmed">
                Confirmed <span className="count-pill">3</span>
              </h3>
              <ul className="example-list">
                <li>Website for a jewellery business.</li>
                <li>Product showcase.</li>
                <li>Customers should be able to contact the business.</li>
              </ul>
            </div>

            <div className="example-col">
              <h3 className="example-col-title is-unclear">
                Unclear <span className="count-pill">4</span>
              </h3>
              <ul className="example-list">
                <li>Modern.</li>
                <li>Attractive.</li>
                <li>Quickly.</li>
                <li>Contact method not specified.</li>
              </ul>
            </div>

            <div className="example-col">
              <h3 className="example-col-title is-missing">
                Missing <span className="count-pill">6</span>
              </h3>
              <ul className="example-list">
                <li>Target audience.</li>
                <li>Business goal.</li>
                <li>Number of pages.</li>
                <li>Payment requirements.</li>
                <li>Budget.</li>
                <li>Hosting and content responsibilities.</li>
              </ul>
            </div>
          </div>

          <div className="example-bottom-grid">
            <div className="example-panel">
              <span className="example-meta-label">Clarification question</span>
              <p className="example-question">
                “Which jewellery categories should the website showcase, and do you have a
                preferred visual style?”
              </p>
            </div>

            <div className="example-panel">
              <span className="example-meta-label">Brief preview</span>
              <dl className="example-brief-dl">
                <div>
                  <dt>Functional requirements</dt>
                  <dd>Product showcase; customer contact option.</dd>
                </div>
                <div>
                  <dt>Timeline</dt>
                  <dd className="tbc-text">To be confirmed</dd>
                </div>
                <div>
                  <dt>Budget</dt>
                  <dd className="tbc-text">To be confirmed</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default IllustrativeExample
