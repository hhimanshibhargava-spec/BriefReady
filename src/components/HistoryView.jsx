import { useState } from 'react'
import { formatDateTime } from '../utils/formatters.js'

function HistoryView({
  projects,
  onSelectProject,
  onRenameProject,
  onDeleteProject,
  onClearAllHistory,
  onNewAnalysis,
  onOpenSidebar,
}) {
  const [query, setQuery] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')

  const trimmed = query.trim().toLowerCase()
  const filtered = trimmed
    ? projects.filter(
        (p) =>
          (p.title || '').toLowerCase().includes(trimmed) ||
          (p.originalRequest || '').toLowerCase().includes(trimmed)
      )
    : projects

  return (
    <div className="history-page">
      <header className="workspace-header">
        <div className="workspace-header-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onOpenSidebar}
            aria-label="Open navigation and history sidebar"
          >
            ☰
          </button>
          <div className="workspace-title-block">
            <h1>Local project history</h1>
            <p className="workspace-meta">
              Stored locally in your browser (IndexedDB). Does not sync across devices.
            </p>
          </div>
        </div>

        <div className="workspace-header-actions">
          {projects.length > 0 && !confirmClear && (
            <button
              type="button"
              className="ws-btn"
              onClick={() => setConfirmClear(true)}
            >
              Clear all history
            </button>
          )}
          <button type="button" className="ws-btn is-primary" onClick={onNewAnalysis}>
            New analysis
          </button>
        </div>
      </header>

      <div className="history-page-body">
        {confirmClear && (
          <div className="form-feedback is-warning history-clear-banner" role="alert">
            <span>
              Delete all {projects.length} saved project
              {projects.length === 1 ? '' : 's'} from this browser? This cannot be undone.
            </span>
            <div className="sidebar-confirm-actions">
              <button
                type="button"
                className="btn-inline-danger"
                onClick={() => {
                  onClearAllHistory()
                  setConfirmClear(false)
                }}
              >
                Delete all
              </button>
              <button
                type="button"
                className="btn-inline-muted"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="history-search-bar">
          <label htmlFor="history-page-search" className="sr-only">
            Search saved projects
          </label>
          <input
            id="history-page-search"
            type="search"
            className="history-page-input"
            placeholder="Search by project title or client request content…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="history-empty-state">
            <h2>{trimmed ? 'No matching projects' : 'No saved projects yet'}</h2>
            <p>
              {trimmed
                ? 'Try a different keyword or clear your search.'
                : 'Analyse a client request and BriefReady will save it here automatically so you can return later.'}
            </p>
            <button type="button" className="btn-primary" onClick={onNewAnalysis}>
              Start your first analysis
            </button>
          </div>
        ) : (
          <div className="history-grid">
            {filtered.map((proj) => (
              <article key={proj.id} className="history-card">
                <div className="history-card-top">
                  {editingId === proj.id ? (
                    <form
                      className="history-rename-form"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (editingTitle.trim()) {
                          onRenameProject(proj.id, editingTitle.trim())
                        }
                        setEditingId(null)
                      }}
                    >
                      <input
                        type="text"
                        className="history-rename-input"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        autoFocus
                      />
                      <div className="history-rename-actions">
                        <button type="submit" className="btn-inline-save">
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn-inline-muted"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <h2>{proj.title || 'Untitled project'}</h2>
                  )}
                  <span className="history-card-date">
                    Updated {formatDateTime(proj.updatedAt || proj.createdAt)}
                  </span>
                </div>

                <p className="history-card-preview">
                  {(proj.originalRequest || '').slice(0, 180)}
                  {(proj.originalRequest || '').length > 180 ? '…' : ''}
                </p>

                <div className="history-card-stats">
                  <span>{proj.confirmed?.length || 0} confirmed</span>
                  <span>{proj.unclear?.length || 0} unclear</span>
                  <span>{proj.missing?.length || 0} missing</span>
                  <span>{proj.questions?.length || 0} questions</span>
                </div>

                <div className="history-card-footer">
                  <button
                    type="button"
                    className="btn-example"
                    onClick={() => onSelectProject(proj.id)}
                  >
                    Open project
                  </button>

                  {confirmDeleteId === proj.id ? (
                    <div className="sidebar-confirm-actions">
                      <button
                        type="button"
                        className="btn-inline-danger"
                        onClick={() => {
                          onDeleteProject(proj.id)
                          setConfirmDeleteId(null)
                        }}
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        className="btn-inline-muted"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="history-card-actions">
                      <button
                        type="button"
                        className="history-action-btn"
                        onClick={() => {
                          setEditingId(proj.id)
                          setEditingTitle(proj.title || 'Untitled project')
                        }}
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        className="history-action-btn is-danger"
                        onClick={() => setConfirmDeleteId(proj.id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default HistoryView
