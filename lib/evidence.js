import { BRIEF_SECTIONS, CORE_TOPICS } from './schema.js'

/**
 * Deterministic text normalization for exact substring evidence checking.
 * - Unicode NFC normalization
 * - Converts curly/smart quotes & apostrophes to straight quotes
 * - Converts dashes/hyphens consistently
 * - Converts non-breaking spaces and collapses all whitespace to single space
 * - Lowercases text for case-insensitive matching
 * Does NOT perform fuzzy matching.
 */
export function normalizeForMatching(text) {
  if (typeof text !== 'string') return ''
  return text
    .normalize('NFC')
    .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u00A0\u200B\u200C\u200D\uFEFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

/**
 * Exact substring verification against the corresponding source text.
 */
export function verifyEvidencePhrase(evidence, sourceText) {
  if (typeof evidence !== 'string' || typeof sourceText !== 'string') {
    return false
  }
  const normalizedEvidence = normalizeForMatching(evidence)
  const normalizedSource = normalizeForMatching(sourceText)
  if (!normalizedEvidence || !normalizedSource) {
    return false
  }
  return normalizedSource.includes(normalizedEvidence)
}

/**
 * Maps each of the 11 core topics to the corresponding structured brief section key.
 */
const TOPIC_TO_BRIEF_KEY = {
  'Project goal': 'projectObjectives',
  'Target audience': 'targetAudience',
  'Required pages or features': 'scopeAndDeliverables',
  'Design and visual direction': 'designDirection',
  'Content and assets': 'contentAndAssets',
  'Functional requirements': 'featuresAndFunctionality',
  'Platform and technical requirements': 'technicalRequirements',
  Integrations: 'integrations',
  Budget: 'budgetAndResponsibilities',
  Timeline: 'timeline',
  'Responsibilities and delivery': 'budgetAndResponsibilities',
}

/**
 * Deterministic evidence verification and brief assembly.
 * Never trusts raw model output for Confirmed items or projectBrief fields.
 */
export function verifyAndAssembleAnalysis({ aiResult, sources }) {
  const sourceMap = new Map()
  for (const src of sources) {
    sourceMap.set(src.id, src)
  }

  const reviewNotes = Array.isArray(aiResult.reviewNotes) ? [...aiResult.reviewNotes] : []
  const verifiedItems = []
  let failedVerificationCount = 0

  for (let i = 0; i < aiResult.items.length; i += 1) {
    const raw = aiResult.items[i]
    const id = `item-${i + 1}`

    // Never allow AI suggestions to be classified as confirmed requirements.
    if (raw.isSuggestion && raw.category === 'confirmed') {
      reviewNotes.push(
        `Suggestion for "${raw.topic}" was moved from Confirmed to Unclear because suggestions cannot be treated as client requirements.`
      )
      verifiedItems.push({
        id,
        topic: raw.topic,
        category: 'unclear',
        item: raw.item,
        evidence: null,
        evidenceVerified: false,
        sourceId: raw.sourceId || 'pasted-text',
        sourceName: sourceMap.get(raw.sourceId || 'pasted-text')?.name || 'Pasted request',
        question:
          raw.question ||
          `Should "${raw.item}" be confirmed as part of the project scope?`,
        priority: raw.priority || 'medium',
        needsReview: true,
        isSuggestion: true,
        userEdited: false,
      })
      continue
    }

    const resolvedSourceId = sourceMap.has(raw.sourceId) ? raw.sourceId : 'pasted-text'
    const source = sourceMap.get(resolvedSourceId)
    const sourceText = source?.extractedText || ''
    const hasEvidence = typeof raw.evidence === 'string' && raw.evidence.trim().length > 0

    if (raw.category === 'confirmed') {
      const sourceReadable = source ? source.extractionQuality !== 'unreadable' : false
      const exactMatch = sourceReadable && hasEvidence && verifyEvidencePhrase(raw.evidence, sourceText)

      if (!exactMatch) {
        failedVerificationCount += 1
        reviewNotes.push(
          `An item under "${raw.topic}" could not be verified with an exact quote from ${
            source?.name || 'the source'
          } and was moved to Unclear for manual review.`
        )
        verifiedItems.push({
          id,
          topic: raw.topic,
          category: 'unclear',
          item: raw.item,
          evidence: null, // Hide failed quotation
          evidenceVerified: false,
          sourceId: resolvedSourceId,
          sourceName: source?.name || 'Pasted request',
          question:
            raw.question ||
            `Please confirm whether this requirement was stated by the client: "${raw.item}"`,
          priority: raw.priority || 'high',
          needsReview: true,
          isSuggestion: Boolean(raw.isSuggestion),
          userEdited: false,
        })
        continue
      }

      verifiedItems.push({
        id,
        topic: raw.topic,
        category: 'confirmed',
        item: raw.item,
        evidence: raw.evidence.trim(),
        evidenceVerified: true,
        sourceId: resolvedSourceId,
        sourceName: source?.name || 'Pasted request',
        question: raw.question || null,
        priority: raw.priority || 'low',
        needsReview: false,
        isSuggestion: false,
        userEdited: false,
      })
      continue
    }

    // For unclear & missing items: still verify evidence if provided, hide if unverified
    let evidenceToKeep = null
    let evidenceVerified = false
    if (hasEvidence && source && source.extractionQuality !== 'unreadable') {
      if (verifyEvidencePhrase(raw.evidence, sourceText)) {
        evidenceToKeep = raw.evidence.trim()
        evidenceVerified = true
      }
    }

    verifiedItems.push({
      id,
      topic: raw.topic,
      category: raw.category,
      item: raw.item,
      evidence: evidenceToKeep,
      evidenceVerified,
      sourceId: resolvedSourceId,
      sourceName: source?.name || 'Pasted request',
      question:
        raw.question ||
        (raw.category === 'missing'
          ? `Could you clarify your expectations for ${raw.topic.toLowerCase()}?`
          : `Could you clarify this detail: "${raw.item}"?`),
      priority: raw.priority || (raw.category === 'missing' ? 'high' : 'medium'),
      needsReview: raw.category === 'unclear',
      isSuggestion: Boolean(raw.isSuggestion),
      userEdited: false,
    })
  }

  // Independently check all 11 core topics; add any absent topic as Missing
  const presentTopics = new Set(verifiedItems.map((it) => it.topic))
  for (const topic of CORE_TOPICS) {
    if (!presentTopics.has(topic)) {
      const highPriorityTopics = new Set([
        'Project goal',
        'Required pages or features',
        'Budget',
        'Timeline',
        'Functional requirements',
      ])
      verifiedItems.push({
        id: `item-missing-${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        topic,
        category: 'missing',
        item: `No details provided for ${topic.toLowerCase()}.`,
        evidence: null,
        evidenceVerified: false,
        sourceId: 'pasted-text',
        sourceName: 'Pasted request',
        question: `What should be confirmed regarding ${topic.toLowerCase()}?`,
        priority: highPriorityTopics.has(topic) ? 'high' : 'medium',
        needsReview: false,
        isSuggestion: false,
        userEdited: false,
      })
    }
  }

  // Deduplicate and build prioritized clarification questions
  const priorityRank = { high: 0, medium: 1, low: 2 }
  const questions = []
  const seenQuestions = new Set()

  for (const entry of verifiedItems) {
    if ((entry.category === 'unclear' || entry.category === 'missing') && entry.question) {
      const normalizedQ = normalizeForMatching(entry.question)
      if (!seenQuestions.has(normalizedQ)) {
        seenQuestions.add(normalizedQ)
        questions.push({
          id: `q-${questions.length + 1}`,
          topic: entry.topic,
          priority: entry.priority || 'medium',
          question: entry.question.trim(),
          relatedItemId: entry.id,
          userEdited: false,
        })
      }
    }
  }

  questions.sort((a, b) => (priorityRank[a.priority] ?? 2) - (priorityRank[b.priority] ?? 2))

  // Assemble structured project brief strictly from verified confirmed items
  const confirmedItems = verifiedItems.filter(
    (entry) => entry.category === 'confirmed' && entry.evidenceVerified && !entry.isSuggestion
  )

  const briefByKey = {}
  for (const section of BRIEF_SECTIONS) {
    briefByKey[section.key] = []
  }

  for (const entry of confirmedItems) {
    const targetKey = TOPIC_TO_BRIEF_KEY[entry.topic] || 'featuresAndFunctionality'
    briefByKey[targetKey].push(entry.item)
  }

  // Project overview summary assembled solely from verified confirmed items
  const overviewParts = []
  const goalItems = confirmedItems.filter((e) => e.topic === 'Project goal').map((e) => e.item)
  if (goalItems.length > 0) {
    overviewParts.push(goalItems.join(' '))
  } else if (confirmedItems.length > 0) {
    overviewParts.push(
      `Client request includes ${confirmedItems.length} verified confirmed requirement${
        confirmedItems.length === 1 ? '' : 's'
      }. Remaining details are to be confirmed.`
    )
  }

  const projectBrief = BRIEF_SECTIONS.map((section) => {
    if (section.key === 'projectOverview') {
      return {
        key: section.key,
        title: section.title,
        content: overviewParts.length > 0 ? overviewParts.join('\n') : 'To be confirmed',
        userEdited: false,
      }
    }
    if (section.key === 'openQuestions') {
      return {
        key: section.key,
        title: section.title,
        content:
          questions.length > 0
            ? questions.map((q) => `[${q.priority.toUpperCase()}] ${q.question}`).join('\n')
            : 'No open questions identified.',
        userEdited: false,
      }
    }
    const itemsForSection = briefByKey[section.key]
    return {
      key: section.key,
      title: section.title,
      content:
        itemsForSection.length > 0
          ? itemsForSection.map((line) => `• ${line}`).join('\n')
          : 'To be confirmed',
      userEdited: false,
    }
  })

  // Deliverables checklist built ONLY from verified Confirmed items
  const checklist = confirmedItems.map((entry, idx) => ({
    id: `chk-${idx + 1}`,
    label: entry.item,
    topic: entry.topic,
    completed: false,
    sourceId: entry.sourceId,
    evidence: entry.evidence,
  }))

  return {
    suggestedTitle: aiResult.suggestedTitle || 'Untitled project',
    items: verifiedItems,
    confirmed: verifiedItems.filter((e) => e.category === 'confirmed'),
    unclear: verifiedItems.filter((e) => e.category === 'unclear'),
    missing: verifiedItems.filter((e) => e.category === 'missing'),
    questions,
    projectBrief,
    checklist,
    reviewNotes: Array.from(new Set(reviewNotes)),
    verificationSummary: {
      totalItems: verifiedItems.length,
      confirmedVerified: confirmedItems.length,
      failedVerifications: failedVerificationCount,
    },
  }
}
