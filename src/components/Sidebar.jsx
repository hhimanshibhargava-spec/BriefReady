import { useState } from 'react'
import { formatDateShort } from '../utils/formatters.js'

function Sidebar({
  projects,
  activeProjectId,
  isCollapsed,
  isMobileOpen,
  storageError,
  onToggleCollapse,
  onCloseMobile,
  onNewAnalysis,
  onSelectProject,
  onRenameProject,
  onDeleteProject,
  onClearAllHistory,
  onGoHome,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [confirmClearAll, setConfirmClearAll] = useState(false)

  const trimmedQuery = searchQuery.trim().toLowerCase()
  const filteredProjects = trimmedQuery
    ? projects.filter(
        (proj) =>
          (proj.title || '').toLowerCase().includes(trimmedQuery) ||
          (proj.originalRequest || '').toLowerCase().includes(trimmedQuery)
      )
    : projects

  function startRename(proj, event) {
    event.stopPropagation()
    setEditingId(proj.id)
    setEditingTitle(proj.title || 'Untitled project')
    setConfirmDeleteId(null)
  }

  function commitRename(id) {
    const cleaned = editingTitle.trim()
    if (cleaned) {
      onRenameProject(id, cleaned)
    }
    setEditingId(null)
    setEditingTitle('')
  }

  function handleConfirmDelete(id, event) {
    event.stopPropagation()
    onDeleteProject(id)
    setConfirmDeleteId(null)
  }

  return (
    <>
      {isMobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`app-sidebar${isCollapsed ? ' is-collapsed' : ''}${
          isMobileOpen ? ' is-mobile-open' : ''
        }`}
        aria-label="Workspace navigation and history"
      >
        <div className="sidebar-top">
          <button
            type="button"
            className="sidebar-brand"
            onClick={() => {
              onGoHome()
              onCloseMobile()
            }}
            aria-label="BriefReady home"
          >
            <span className="sidebar-brand-mark" aria-hidden="true">
              B
            </span>
            {!isCollapsed && (
              <span className="sidebar-brand-text">
                BriefReady<span className="wordmark-dot" aria-hidden="true" />
              </span>
            )}
          </button>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? '»' : '«'}
          </button>

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <div className="sidebar-actions">
          <button
            type="button"
            className="sidebar-new-btn"
            onClick={() => {
              onNewAnalysis()
              onCloseMobile()
            }}
            title="New analysis"
          >
            <span aria-hidden="true">+</span>
            {!isCollapsed && <span>New analysis</span>}
          </button>
        </div>

        {!isCollapsed && (
          <>
            <div className="sidebar-search-wrap">
              <label htmlFor="history-search" className="sr-only">
                Search history
              </label>
              <input
                id="history-search"
                type="search"
                className="sidebar-search"
                placeholder="Search history…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="sidebar-history-header">
              <span className="sidebar-section-label">
                History ({filteredProjects.length})
              </span>
              {projects.length > 0 && !confirmClearAll && (
                <button
                  type="button"
                  className="sidebar-text-btn"
                  onClick={() => setConfirmClearAll(true)}
                >
                  Clear all
                </button>
              )}
            </div>

            {confirmClearAll && (
              <div className="sidebar-confirm-box" role="alert">
                <p>Delete all local history from this browser?</p>
                <div className="sidebar-confirm-actions">
                  <button
                    type="button"
                    className="btn-inline-danger"
                    onClick={() => {
                      onClearAllHistory()
                      setConfirmClearAll(false)
                    }}
                  >
                    Delete all
                  </button>
                  <button
                    type="button"
                    className="btn-inline-muted"
                    onClick={() => setConfirmClearAll(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {storageError && (
              <div className="sidebar-storage-warning" role="status">
                {storageError}
              </div>
            )}

            <div className="sidebar-history-list">
              {filteredProjects.length === 0 ? (
                <p className="sidebar-empty">
                  {trimmedQuery
                    ? 'No saved projects match your search.'
                    : 'No saved analyses yet. Projects you analyse will appear here automatically.'}
                </p>
              ) : (
                filteredProjects.map((proj) => {
                  const isActive = proj.id === activeProjectId
                  const preview = (proj.originalRequest || '')
                    .replace(/\s+/g, ' ')
                    .trim()
                    .slice(0, 72)

                  return (
                    <div
                      key={proj.id}
                      className={`history-item${isActive ? ' is-active' : ''}`}
                    >
                      {editingId === proj.id ? (
                        <form
                          className="history-rename-form"
                          onSubmit={(e) => {
                            e.preventDefault()
                            commitRename(proj.id)
                          }}
                        >
                          <input
                            type="text"
                            className="history-rename-input"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') {
                                setEditingId(null)
                                setEditingTitle('')
                              }
                            }}
                          />
                          <div className="history-rename-actions">
                            <button type="submit" className="btn-inline-save">
                              Save
                            </button>
                            <button
                              type="button"
                              className="btn-inline-muted"
                              onClick={() => {
                                setEditingId(null)
                                setEditingTitle('')
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="history-item-main"
                            onClick={() => {
                              onSelectProject(proj.id)
                              onCloseMobile()
                            }}
                          >
                            <span className="history-item-title">
                              {proj.title || 'Untitled project'}
                            </span>
                            {preview && (
                              <span className="history-item-preview">
                                {preview}
                                {(proj.originalRequest || '').length > 72 ? '…' : ''}
                              </span>
                            )}
                            <span className="history-item-meta">
                              {formatDateShort(proj.updatedAt || proj.createdAt)}
                              {proj.attachments?.length > 0 &&
                                ` · ${proj.attachments.length} file${
                                  proj.attachments.length === 1 ? '' : 's'
                                }`}
                            </span>
                          </button>

                          {confirmDeleteId === proj.id ? (
                            <div className="history-delete-confirm">
                              <span>Delete?</span>
                              <button
                                type="button"
                                className="btn-inline-danger"
                                onClick={(e) => handleConfirmDelete(proj.id, e)}
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                className="btn-inline-muted"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setConfirmDeleteId(null)
                                }}
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div className="history-item-actions">
                              <button
                                type="button"
                                className="history-action-btn"
                                onClick={(e) => startRename(proj, e)}
                                aria-label={`Rename ${proj.title || 'project'}`}
                                title="Rename"
                              >
                                Rename
                              </button>
                              <button
                                type="button"
                                className="history-action-btn is-danger"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setConfirmDeleteId(proj.id)
                                }}
                                aria-label={`Delete ${proj.title || 'project'}`}
                                title="Delete"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )
                })
              )}
            </div>

            <div className="sidebar-footer-note">
              <p>
                History is stored locally in this browser (IndexedDB). Clearing
                browser data or switching devices will make it unavailable.
              </p>
            </div>
          </>
        )}
      </aside>
    </>
  )
}

export default Sidebar
