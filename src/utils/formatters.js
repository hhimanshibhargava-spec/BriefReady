export function formatDateShort(isoString) {
  if (!isoString) return ''
  try {
    const date = new Date(isoString)
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date)
  } catch {
    return isoString
  }
}

export function formatDateTime(isoString) {
  if (!isoString) return ''
  try {
    const date = new Date(isoString)
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date)
  } catch {
    return isoString
  }
}

export function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatBriefForCopy(project) {
  const lines = [`# ${project.title || 'Project Brief'}`, '']
  for (const section of project.projectBrief || []) {
    lines.push(`## ${section.title}${section.userEdited ? ' (Edited by you)' : ''}`)
    lines.push(section.content || 'To be confirmed')
    lines.push('')
  }
  if (project.checklist && project.checklist.length > 0) {
    lines.push('## Verified deliverables checklist')
    for (const item of project.checklist) {
      lines.push(`- [${item.completed ? 'x' : ' '}] ${item.label}`)
    }
    lines.push('')
  }
  return lines.join('\n').trim()
}

export function formatQuestionsForCopy(project) {
  const lines = [`Clarification questions — ${project.title || 'Project'}`, '']
  for (const q of project.questions || []) {
    lines.push(`[${(q.priority || 'medium').toUpperCase()}] (${q.topic}) ${q.question}`)
  }
  return lines.join('\n').trim()
}

export function formatCompleteAnalysisForCopy(project) {
  const sections = []
  sections.push(`# BriefReady Analysis: ${project.title || 'Untitled project'}`)
  sections.push('')

  sections.push('## Confirmed requirements (verified)')
  if (project.confirmed?.length) {
    for (const item of project.confirmed) {
      const quote = item.evidence ? ` — "${item.evidence}"` : ''
      sections.push(`- [${item.topic}] ${item.item}${quote}`)
    }
  } else {
    sections.push('- None verified yet.')
  }
  sections.push('')

  sections.push('## Unclear requirements')
  if (project.unclear?.length) {
    for (const item of project.unclear) {
      const flag = item.needsReview ? ' (Needs review)' : ''
      sections.push(`- [${item.topic}]${flag} ${item.item}`)
    }
  } else {
    sections.push('- None identified.')
  }
  sections.push('')

  sections.push('## Missing information')
  if (project.missing?.length) {
    for (const item of project.missing) {
      sections.push(`- [${item.topic}] ${item.item}`)
    }
  } else {
    sections.push('- None identified.')
  }
  sections.push('')

  sections.push(formatQuestionsForCopy(project))
  sections.push('')
  sections.push(formatBriefForCopy(project))
  return sections.join('\n').trim()
}

export function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      const base64 = result.includes(',') ? result.split(',')[1] : result
      resolve(base64)
    }
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`))
    reader.readAsDataURL(file)
  })
}
