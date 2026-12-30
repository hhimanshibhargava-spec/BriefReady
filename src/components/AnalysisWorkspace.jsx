import { useMemo, useState } from 'react'
import {
  formatBriefForCopy,
  formatCompleteAnalysisForCopy,
  formatDateTime,
  formatQuestionsForCopy,
} from '../utils/formatters.js'

function renderHighlightedSource(sourceText, quote) {
  if (!sourceText) {
    return (
      <p className="source-empty">
        No selectable text was extracted for this source.
      </p>
    )
  }
  if (!quote || !quote.trim()) {
    return <pre className="source-text">{sourceText}</pre>
  }

  // Case-insensitive exact substring highlight for visual convenience
  const lowerSource = sourceText.toLowerCase()
  const lowerQuote = quote.trim().toLowerCase()
  const idx = lowerSource.indexOf(lowerQuote)

  if (idx === -1) {
    return <pre className="source-text">{sourceText}</pre>
  }

  const before = sourceText.slice(0, idx)
  const match = sourceText.slice(idx, idx + quote.trim().length)
  const after = sourceText.slice(idx + quote.trim().length)

  return (
    <pre className="source-text">
      {before}
      <mark className="evidence-highlight">{match}</mark>
      {after}
    </pre>
  )
}

function AnalysisWorkspace({
  project,
  isReanalyzing,
  errorMessage,
  onDismissError,
  saveStatus,
  onUpdateProject,
  onSaveNow,
  onReanalyze,
  onNewAnalysis,
  onOpenHistory,
  onOpenSidebar,
  onClearToNew,
}) {
  const [activeTab, setActiveTab] = useState('confirmed')
  const [mobilePane, setMobilePane] = useState('analysis') // 'source' | 'analysis'
  const [selectedEvidence, setSelectedEvidence] = useState(null)
  const [selectedSourceId, setSelectedSourceId] = useState('pasted-text')
  const [copyFeedback, setCopyFeedback] = useState(null)
  const [editingQuestionId, setEditingQuestionId] = useState(null)
  const [editingSectionKey, setEditingSectionKey] = useState(null)
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState(project.title || '')

  const sources = useMemo(() => {
    if (Array.isArray(project.sources) && project.sources.length > 0) {
      return project.sources
    }
    return [
      {
        id: 'pasted-text',
        name: 'Pasted request',
        type: 'text',
        extractedText: project.originalRequest || '',
        extractionQuality: 'good',
        warning: null,
      },
    ]
  }, [project.sources, project.originalRequest])

  const activeSource =
    sources.find((s) => s.id === selectedSourceId) || sources[0]

  async function handleCopy(text, label) {
    try {
      await navigator.clipboard.writeText(text)
      setCopyFeedback(`${label} copied`)
      setTimeout(() => setCopyFeedback(null), 2200)
    } catch {
      setCopyFeedback('Could not access clipboard')
      setTimeout(() => setCopyFeedback(null), 2500)
    }
  }

  function handleSelectEvidence(item) {
    if (!item.evidence) return
    setSelectedSourceId(item.sourceId || 'pasted-text')
    setSelectedEvidence({ itemId: item.id, quote: item.evidence })
    setMobilePane('source')
  }

  function handleQuestionEdit(questionId, nextText) {
    const updatedQuestions = (project.questions || []).map((q) =>
      q.id === questionId ? { ...q, question: nextText, userEdited: true } : q
    )
    onUpdateProject({ ...project, questions: updatedQuestions })
  }

  function handleSectionEdit(sectionKey, nextContent) {
    const updatedBrief = (project.projectBrief || []).map((s) =>
      s.key === sectionKey ? { ...s, content: nextContent, userEdited: true } : s
    )
    onUpdateProject({ ...project, projectBrief: updatedBrief })
  }

  function handleToggleChecklist(checkId) {
    const updatedChecklist = (project.checklist || []).map((c) =>
      c.id === checkId ? { ...c, completed: !c.completed } : c
    )
    onUpdateProject({ ...project, checklist: updatedChecklist })
  }

  function handleTitleCommit() {
    const cleaned = titleDraft.trim()
    if (cleaned && cleaned !== project.title) {
      onUpdateProject({ ...project, title: cleaned })
    }
    setEditingTitle(false)
  }

  const confirmedCount = project.confirmed?.length || 0
  const unclearCount = project.unclear?.length || 0
  const missingCount = project.missing?.length || 0
  const questionsCount = project.questions?.length || 0
  const failedCount = project.verificationSummary?.failedVerifications || 0

  return (
    <div className="workspace-shell">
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
            {editingTitle ? (
              <form
                className="workspace-title-form"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleTitleCommit()
                }}
              >
                <input
                  type="text"
                  className="workspace-title-input"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={handleTitleCommit}
                  autoFocus
                  aria-label="Project title"
                />
              </form>
            ) : (
              <button
                type="button"
                className="workspace-title-btn"
                onClick={() => {
                  setTitleDraft(project.title || 'Untitled project')
                  setEditingTitle(true)
                }}
                title="Click to rename project"
              >
                <h1>{project.title || 'Untitled project'}</h1>
              </button>
            )}
            <p className="workspace-meta">
              Saved locally · Updated {formatDateTime(project.updatedAt)}
              {saveStatus ? ` · ${saveStatus}` : ''}
            </p>
          </div>
        </div>

        <div className="workspace-header-actions">
          <button
            type="button"
            className="ws-btn"
            onClick={onOpenHistory}
          >
            History
          </button>
          <button
            type="button"
            className="ws-btn"
            onClick={() => onSaveNow(project)}
          >
            Save changes
          </button>
          <button
            type="button"
            className="ws-btn"
            onClick={() => onReanalyze(project)}
            disabled={isReanalyzing || !(project.originalRequest || '').trim()}
            title={
              !(project.originalRequest || '').trim()
                ? 'Original text is empty (attachment-only requests cannot be reanalysed from local history).'
                : 'Run a fresh analysis and save it as a new version'
            }
          >
            {isReanalyzing ? 'Reanalysing…' : 'Reanalyse'}
          </button>
          <button
            type="button"
            className="ws-btn is-primary"
            onClick={onNewAnalysis}
          >
            New analysis
          </button>
        </div>
      </header>

      <div className="workspace-subbar">
        <div className="workspace-copy-actions">
          <button
            type="button"
            className="copy-pill"
            onClick={() => handleCopy(formatBriefForCopy(project), 'Project brief')}
          >
            Copy brief
          </button>
          <button
            type="button"
            className="copy-pill"
            onClick={() => handleCopy(formatQuestionsForCopy(project), 'Questions')}
          >
            Copy questions
          </button>
          <button
            type="button"
            className="copy-pill"
            onClick={() =>
              handleCopy(formatCompleteAnalysisForCopy(project), 'Full analysis')
            }
          >
            Copy analysis
          </button>
          <button
            type="button"
            className="copy-pill is-muted"
            onClick={onClearToNew}
          >
            Clear
          </button>
          {copyFeedback && (
            <span className="copy-toast" role="status">
              {copyFeedback}
            </span>
          )}
        </div>

        <div className="workspace-verification-badges">
          <span className="verify-pill is-verified">
            {confirmedCount} verified confirmed
          </span>
          {failedCount > 0 && (
            <span className="verify-pill is-review">
              {failedCount} moved to review
            </span>
          )}
        </div>
      </div>

      {/* Mobile split toggle */}
      {errorMessage && (
        <div className="workspace-error-banner" role="alert">
          <span>{errorMessage}</span>
          {onDismissError && (
            <button
              type="button"
              className="btn-inline-muted"
              onClick={onDismissError}
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      <div className="mobile-pane-tabs" role="tablist" aria-label="Workspace view">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'source'}
          className={`mobile-pane-tab${mobilePane === 'source' ? ' is-active' : ''}`}
          onClick={() => setMobilePane('source')}
        >
          Source request
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'analysis'}
          className={`mobile-pane-tab${mobilePane === 'analysis' ? ' is-active' : ''}`}
          onClick={() => setMobilePane('analysis')}
        >
          Analysis & brief
        </button>
      </div>

      <div className="workspace-split">
        {/* LEFT PANE: Original client request & sources */}
        <section
          className={`workspace-pane pane-source${
            mobilePane === 'source' ? ' is-mobile-visible' : ''
          }`}
          aria-label="Original client request and sources"
        >
          <div className="pane-header">
            <h2>Source request</h2>
            {selectedEvidence && (
              <button
                type="button"
                className="clear-highlight-btn"
                onClick={() => setSelectedEvidence(null)}
              >
                Clear highlight
              </button>
            )}
          </div>

          {sources.length > 1 && (
            <div className="source-tabs" role="tablist" aria-label="Sources">
              {sources.map((src) => (
                <button
                  key={src.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSource.id === src.id}
                  className={`source-tab${
                    activeSource.id === src.id ? ' is-active' : ''
                  }`}
                  onClick={() => {
                    setSelectedSourceId(src.id)
                    setSelectedEvidence(null)
                  }}
                >
                  {src.name}
                </button>
              ))}
            </div>
          )}

          {activeSource?.warning && (
            <div className="source-warning" role="status">
              {activeSource.warning}
            </div>
          )}

          <div className="source-body">
            {renderHighlightedSource(
              activeSource?.extractedText,
              selectedEvidence?.quote
            )}
          </div>

          {project.attachments?.length > 0 && (
            <div className="source-attachments-meta">
              <span className="meta-heading">Attachment metadata</span>
              <ul>
                {project.attachments.map((att) => (
                  <li key={att.id}>
                    <strong>{att.name}</strong> ({att.mimeType === 'application/pdf' ? 'PDF' : 'Image'}) — stored as metadata &amp; extracted text only.
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* RIGHT PANE: Tabs for Confirmed, Unclear, Missing, Questions, Brief */}
        <section
          className={`workspace-pane pane-analysis${
            mobilePane === 'analysis' ? ' is-mobile-visible' : ''
          }`}
          aria-label="Structured analysis and project brief"
        >
          <div className="analysis-tabs" role="tablist" aria-label="Analysis sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'confirmed'}
              className={`analysis-tab${activeTab === 'confirmed' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('confirmed')}
            >
              Confirmed <span>{confirmedCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'unclear'}
              className={`analysis-tab${activeTab === 'unclear' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('unclear')}
            >
              Unclear <span>{unclearCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'missing'}
              className={`analysis-tab${activeTab === 'missing' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('missing')}
            >
              Missing <span>{missingCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'questions'}
              className={`analysis-tab${activeTab === 'questions' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('questions')}
            >
              Questions <span>{questionsCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'brief'}
              className={`analysis-tab${activeTab === 'brief' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('brief')}
            >
              Project brief
            </button>
          </div>

          <div className="analysis-body">
            {project.reviewNotes?.length > 0 && (
              <div className="review-notes-box">
                <span className="review-notes-label">Review notes</span>
                <ul>
                  {project.reviewNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === 'confirmed' && (
              <div className="item-list">
                {confirmedCount === 0 ? (
                  <p className="tab-empty">
                    No requirements could be verified verbatim from the source. Check the
                    Unclear and Missing tabs to confirm details with the client.
                  </p>
                ) : (
                  project.confirmed.map((item) => (
                    <article
                      key={item.id}
                      className={`analysis-card is-confirmed${
                        selectedEvidence?.itemId === item.id ? ' is-selected' : ''
                      }`}
                    >
                      <div className="card-top">
                        <span className="topic-tag">{item.topic}</span>
                        <span className="status-tag is-confirmed">Verified quote</span>
                      </div>
                      <p className="card-item-text">{item.item}</p>
                      {item.evidence && (
                        <button
                          type="button"
                          className="evidence-quote-btn"
                          onClick={() => handleSelectEvidence(item)}
                        >
                          <span className="quote-source">{item.sourceName}:</span> “
                          {item.evidence}”
                        </button>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === 'unclear' && (
              <div className="item-list">
                {unclearCount === 0 ? (
                  <p className="tab-empty">No unclear or conflicting items flagged.</p>
                ) : (
                  project.unclear.map((item) => (
                    <article key={item.id} className="analysis-card is-unclear">
                      <div className="card-top">
                        <span className="topic-tag">{item.topic}</span>
                        <div className="card-badges">
                          {item.isSuggestion && (
                            <span className="status-tag is-suggestion">Suggestion</span>
                          )}
                          {item.needsReview && (
                            <span className="status-tag is-review">Needs review</span>
                          )}
                        </div>
                      </div>
                      <p className="card-item-text">{item.item}</p>
                      {item.evidence && item.evidenceVerified && (
                        <button
                          type="button"
                          className="evidence-quote-btn"
                          onClick={() => handleSelectEvidence(item)}
                        >
                          <span className="quote-source">{item.sourceName}:</span> “
                          {item.evidence}”
                        </button>
                      )}
                      {item.question && (
                        <p className="card-question">
                          <strong>Clarify:</strong> {item.question}
                        </p>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === 'missing' && (
              <div className="item-list">
                {missingCount === 0 ? (
                  <p className="tab-empty">All 11 core topics were addressed.</p>
                ) : (
                  project.missing.map((item) => (
                    <article key={item.id} className="analysis-card is-missing">
                      <div className="card-top">
                        <span className="topic-tag">{item.topic}</span>
                        <span className={`priority-tag is-${item.priority || 'medium'}`}>
                          {item.priority || 'medium'} priority
                        </span>
                      </div>
                      <p className="card-item-text">{item.item}</p>
                      {item.question && (
                        <p className="card-question">
                          <strong>Ask client:</strong> {item.question}
                        </p>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="item-list">
                {questionsCount === 0 ? (
                  <p className="tab-empty">No clarification questions generated.</p>
                ) : (
                  project.questions.map((q) => (
                    <article key={q.id} className="analysis-card">
                      <div className="card-top">
                        <span className="topic-tag">{q.topic}</span>
                        <div className="card-badges">
                          {q.userEdited && (
                            <span className="edited-badge">Edited by you</span>
                          )}
                          <span className={`priority-tag is-${q.priority || 'medium'}`}>
                            {q.priority || 'medium'}
                          </span>
                        </div>
                      </div>

                      {editingQuestionId === q.id ? (
                        <div className="inline-editor">
                          <textarea
                            className="inline-textarea"
                            value={q.question}
                            onChange={(e) => handleQuestionEdit(q.id, e.target.value)}
                            rows={3}
                          />
                          <button
                            type="button"
                            className="btn-inline-save"
                            onClick={() => setEditingQuestionId(null)}
                          >
                            Done
                          </button>
                        </div>
                      ) : (
                        <div className="editable-row">
                          <p className="card-item-text">{q.question}</p>
                          <button
                            type="button"
                            className="btn-inline-edit"
                            onClick={() => setEditingQuestionId(q.id)}
                          >
                            Edit
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeTab === 'brief' && (
              <div className="brief-view">
                <p className="brief-intro">
                  Only verified <strong>Confirmed</strong> requirements populate this
                  brief automatically. All unresolved fields remain marked{' '}
                  <em>To be confirmed</em>.
                </p>

                <div className="brief-sections">
                  {(project.projectBrief || []).map((section) => (
                    <div key={section.key} className="brief-section-card">
                      <div className="brief-section-header">
                        <h3>{section.title}</h3>
                        <div className="card-badges">
                          {section.userEdited && (
                            <span className="edited-badge">Edited by you</span>
                          )}
                          <button
                            type="button"
                            className="btn-inline-edit"
                            onClick={() =>
                              setEditingSectionKey(
                                editingSectionKey === section.key ? null : section.key
                              )
                            }
                          >
                            {editingSectionKey === section.key ? 'Done' : 'Edit'}
                          </button>
                        </div>
                      </div>

                      {editingSectionKey === section.key ? (
                        <textarea
                          className="inline-textarea"
                          value={section.content}
                          onChange={(e) => handleSectionEdit(section.key, e.target.value)}
                          rows={4}
                        />
                      ) : (
                        <pre
                          className={`brief-section-content${
                            section.content === 'To be confirmed' ? ' is-tbc' : ''
                          }`}
                        >
                          {section.content}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>

                <div className="checklist-section">
                  <h3>Deliverables checklist (Confirmed only)</h3>
                  {!project.checklist || project.checklist.length === 0 ? (
                    <p className="tab-empty">
                      No verified confirmed deliverables yet. Confirm open questions with
                      the client before finalising the checklist.
                    </p>
                  ) : (
                    <ul className="checklist">
                      {project.checklist.map((item) => (
                        <li key={item.id} className="checklist-item">
                          <label>
                            <input
                              type="checkbox"
                              checked={Boolean(item.completed)}
                              onChange={() => handleToggleChecklist(item.id)}
                            />
                            <span className={item.completed ? 'is-done' : ''}>
                              {item.label}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AnalysisWorkspace
