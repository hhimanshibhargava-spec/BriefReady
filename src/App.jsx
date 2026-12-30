import { useCallback, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import RequestInput from './components/RequestInput.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import IllustrativeExample from './components/IllustrativeExample.jsx'
import { HeroDoodles } from './components/FreelanceDoodles.jsx'
import AnalysisWorkspace from './components/AnalysisWorkspace.jsx'
import HistoryView from './components/HistoryView.jsx'
import {
  clearAllProjects,
  createProjectId,
  deleteProject,
  listProjects,
  saveProject,
} from './utils/historyDb.js'

function App() {
  const [view, setView] = useState('landing') // 'landing' | 'workspace' | 'history'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const [projects, setProjects] = useState([])
  const [activeProjectId, setActiveProjectId] = useState(null)
  const [storageError, setStorageError] = useState(null)
  const [saveStatus, setSaveStatus] = useState('')

  const [requestText, setRequestText] = useState('')
  const [attachments, setAttachments] = useState([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [errorMessage, setErrorMessage] = useState(null)

  const loadHistory = useCallback(async () => {
    try {
      const saved = await listProjects()
      setProjects(saved)
      setStorageError(null)
    } catch {
      setStorageError(
        'Local browser storage (IndexedDB) is unavailable. Analyses will still work during this session.'
      )
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const activeProject = projects.find((p) => p.id === activeProjectId) || null

  function scrollToRequestInput() {
    setView('landing')
    setTimeout(() => {
      const el = document.getElementById('request-input')
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 40)
  }

  function handleNewAnalysis() {
    setErrorMessage(null)
    setActiveProjectId(null)
    setRequestText('')
    setAttachments([])
    scrollToRequestInput()
  }

  function handleSelectProject(id) {
    setErrorMessage(null)
    setActiveProjectId(id)
    setSaveStatus('')
    setView('workspace')
  }

  async function persistProject(record, statusMessage = 'Saved') {
    const updatedRecord = {
      ...record,
      updatedAt: new Date().toISOString(),
    }

    setProjects((prev) => {
      const exists = prev.some((p) => p.id === updatedRecord.id)
      const next = exists
        ? prev.map((p) => (p.id === updatedRecord.id ? updatedRecord : p))
        : [updatedRecord, ...prev]
      return [...next].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
    })

    try {
      await saveProject(updatedRecord)
      setStorageError(null)
      setSaveStatus(statusMessage)
    } catch {
      setStorageError(
        'Could not save changes to local browser storage. Keep this tab open or copy your brief.'
      )
      setSaveStatus('Save failed')
    }
  }

  async function handleAnalyzeSubmit(event) {
    event.preventDefault()
    if (isAnalyzing) return
    setErrorMessage(null)

    if (!requestText.trim() && attachments.length === 0) {
      setErrorMessage('Paste a client request or attach a PDF/screenshot before analysing.')
      return
    }

    setIsAnalyzing(true)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestText,
          attachments,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(
          data.error || `Analysis failed with status ${response.status}. Please try again.`
        )
      }

      const now = new Date().toISOString()
      const newProject = {
        id: createProjectId(),
        title: data.suggestedTitle || 'Untitled project',
        originalRequest: requestText,
        createdAt: now,
        updatedAt: now,
        attachments: attachments.map((att) => ({
          id: att.id,
          name: att.name,
          mimeType: att.mimeType,
          size: att.size,
        })),
        sources: data.sources || [],
        items: data.items || [],
        confirmed: data.confirmed || [],
        unclear: data.unclear || [],
        missing: data.missing || [],
        questions: data.questions || [],
        projectBrief: data.projectBrief || [],
        checklist: data.checklist || [],
        reviewNotes: data.reviewNotes || [],
        verificationSummary: data.verificationSummary || null,
      }

      await persistProject(newProject, 'Saved automatically')
      setActiveProjectId(newProject.id)
      setView('workspace')
    } catch (err) {
      // Preserve user's pasted input and attachments on error
      setErrorMessage(
        err.message || 'Network error while contacting the analysis service. Please try again.'
      )
    } finally {
      setIsAnalyzing(false)
    }
  }

  async function handleReanalyze(project) {
    if (isAnalyzing) return
    setErrorMessage(null)
    setIsAnalyzing(true)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestText: project.originalRequest || '',
          attachments: [],
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(
          data.error || `Reanalysis failed with status ${response.status}.`
        )
      }

      // Preserve the previous saved project in History by creating a new versioned entry
      const now = new Date().toISOString()
      const reanalyzedProject = {
        id: createProjectId(),
        title: `${project.title || 'Project'} (reanalysed)`,
        originalRequest: project.originalRequest || '',
        createdAt: now,
        updatedAt: now,
        attachments: project.attachments || [],
        sources: data.sources || project.sources || [],
        items: data.items || [],
        confirmed: data.confirmed || [],
        unclear: data.unclear || [],
        missing: data.missing || [],
        questions: data.questions || [],
        projectBrief: data.projectBrief || [],
        checklist: data.checklist || [],
        reviewNotes: data.reviewNotes || [],
        verificationSummary: data.verificationSummary || null,
      }

      await persistProject(reanalyzedProject, 'New version saved')
      setActiveProjectId(reanalyzedProject.id)
    } catch (err) {
      setErrorMessage(err.message || 'Reanalysis failed. Your previous saved project is untouched.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  function handleUpdateProject(updated) {
    persistProject(updated, 'Changes saved')
  }

  async function handleRenameProject(id, newTitle) {
    const target = projects.find((p) => p.id === id)
    if (!target) return
    await persistProject({ ...target, title: newTitle }, 'Renamed')
  }

  async function handleDeleteProject(id) {
    setProjects((prev) => prev.filter((p) => p.id !== id))
    if (activeProjectId === id) {
      setActiveProjectId(null)
      setView('landing')
    }
    try {
      await deleteProject(id)
    } catch {
      setStorageError('Could not remove project from local browser storage.')
    }
  }

  async function handleClearAllHistory() {
    setProjects([])
    setActiveProjectId(null)
    if (view === 'workspace') {
      setView('landing')
    }
    try {
      await clearAllProjects()
    } catch {
      setStorageError('Could not clear local browser storage.')
    }
  }

  return (
    <div className={`app-shell${sidebarCollapsed ? ' sidebar-is-collapsed' : ''}`}>
      <Sidebar
        projects={projects}
        activeProjectId={activeProjectId}
        isCollapsed={sidebarCollapsed}
        isMobileOpen={mobileSidebarOpen}
        storageError={storageError}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onNewAnalysis={handleNewAnalysis}
        onSelectProject={handleSelectProject}
        onRenameProject={handleRenameProject}
        onDeleteProject={handleDeleteProject}
        onClearAllHistory={handleClearAllHistory}
        onGoHome={() => setView('landing')}
      />

      <div className="app-main-area" id="top">
        {view === 'workspace' && activeProject ? (
          <AnalysisWorkspace
            key={activeProject.id}
            project={activeProject}
            isReanalyzing={isAnalyzing}
            errorMessage={errorMessage}
            onDismissError={() => setErrorMessage(null)}
            saveStatus={saveStatus}
            onUpdateProject={handleUpdateProject}
            onSaveNow={(proj) => persistProject(proj, 'Saved manually')}
            onReanalyze={handleReanalyze}
            onNewAnalysis={handleNewAnalysis}
            onOpenHistory={() => setView('history')}
            onOpenSidebar={() => setMobileSidebarOpen(true)}
            onClearToNew={handleNewAnalysis}
          />
        ) : view === 'history' ? (
          <HistoryView
            projects={projects}
            onSelectProject={handleSelectProject}
            onRenameProject={handleRenameProject}
            onDeleteProject={handleDeleteProject}
            onClearAllHistory={handleClearAllHistory}
            onNewAnalysis={handleNewAnalysis}
            onOpenSidebar={() => setMobileSidebarOpen(true)}
          />
        ) : (
          <div className="page">
            <Header
              historyCount={projects.length}
              onOpenSidebar={() => setMobileSidebarOpen(true)}
              onGoHome={() => setView('landing')}
              onStartAnalysing={scrollToRequestInput}
              onShowHistory={() => setView('history')}
            />

            <main className="main-content">
              <section className="hero-section" aria-labelledby="hero-heading">
                <HeroDoodles />
                <div className="container">
                  <div className="hero-inner">
                    <div className="hero-heading-row">
                      <div className="hero-copy">
                        <p className="eyebrow">A clearer start to every project.</p>
                        <h1 id="hero-heading" className="hero-title">
                          Turn scattered ideas into clear project briefs.
                        </h1>
                        <p className="hero-description">
                          BriefReady helps freelancers identify confirmed requirements, unclear
                          details, and thoughtful questions to ask clients before starting work.
                        </p>
                      </div>
                    </div>

                    <RequestInput
                      requestText={requestText}
                      attachments={attachments}
                      isAnalyzing={isAnalyzing}
                      errorMessage={errorMessage}
                      onTextChange={(next) => {
                        setRequestText(next)
                        if (errorMessage) setErrorMessage(null)
                      }}
                      onAttachmentsChange={setAttachments}
                      onClear={() => {
                        setRequestText('')
                        setAttachments([])
                        setErrorMessage(null)
                      }}
                      onSubmit={handleAnalyzeSubmit}
                    />
                  </div>
                </div>
              </section>

              <HowItWorks />

              <IllustrativeExample
                onTryExample={(sample) => {
                  setRequestText(sample)
                  setErrorMessage(null)
                  scrollToRequestInput()
                }}
              />

              <section className="cta-section" aria-labelledby="cta-heading">
                <div className="container cta-inner">
                  <h2 id="cta-heading">Ready to bring clarity to your next client brief?</h2>
                  <p>
                    Paste an email, chat thread, or PDF above and walk into kickoff knowing what
                    is confirmed and what still needs an answer.
                  </p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={scrollToRequestInput}
                  >
                    Start analysing a request
                  </button>
                </div>
              </section>
            </main>

            <footer className="site-footer">
              <div className="container footer-inner">
                <span className="footer-brand">
                  BriefReady<span className="wordmark-dot" aria-hidden="true" />
                </span>
                <span>Clear requirements before development begins.</span>
              </div>
            </footer>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
