function Header({
  historyCount,
  onOpenSidebar,
  onGoHome,
  onStartAnalysing,
  onShowHistory,
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="header-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onOpenSidebar}
            aria-label="Open navigation and history sidebar"
          >
            ☰
          </button>
          <a
            href="#top"
            className="wordmark"
            onClick={(e) => {
              e.preventDefault()
              onGoHome()
            }}
            aria-label="BriefReady home"
          >
            <span>BriefReady</span>
            <span className="wordmark-dot" aria-hidden="true" />
          </a>
        </div>

        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#how-it-works" className="nav-link">
            How it works
          </a>
          <a href="#example" className="nav-link nav-link-optional">
            Example
          </a>
          <button
            type="button"
            className="nav-link nav-btn"
            onClick={onShowHistory}
          >
            History{historyCount > 0 ? ` (${historyCount})` : ''}
          </button>
          <button
            type="button"
            className="nav-cta"
            onClick={onStartAnalysing}
          >
            Start analysing
          </button>
        </nav>
      </div>
    </header>
  )
}

export default Header
