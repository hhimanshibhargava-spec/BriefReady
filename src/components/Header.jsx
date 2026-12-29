function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#" className="wordmark" aria-label="BriefReady home">
          <span>BriefReady</span>
          <span className="wordmark-dot" aria-hidden="true" />
        </a>

        <nav aria-label="Primary navigation">
          <a href="#how-it-works" className="nav-link">
            How it works
          </a>
        </nav>
      </div>
    </header>
  )
}

export default Header
