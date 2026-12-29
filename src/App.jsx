import Header from './components/Header.jsx'
import RequestInput from './components/RequestInput.jsx'
import HowItWorks from './components/HowItWorks.jsx'

function App() {
  return (
    <div className="page">
      <Header />

      <main className="main-content">
        <section className="hero-section" aria-labelledby="hero-heading">
          <div className="container">
            <div className="hero-inner">
              <p className="eyebrow">A clearer start to every project.</p>
              <h1 id="hero-heading" className="hero-title">
                Turn scattered ideas into clear project briefs.
              </h1>
              <p className="hero-description">
                BriefReady helps freelancers identify confirmed requirements, unclear details, and
                thoughtful questions to ask clients before starting work.
              </p>

              <RequestInput />
            </div>
          </div>
        </section>

        <HowItWorks />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>BriefReady</span>
          <span>Calm clarity before kickoff.</span>
        </div>
      </footer>
    </div>
  )
}

export default App
