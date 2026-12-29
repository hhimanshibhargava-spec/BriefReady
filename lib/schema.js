import { z } from 'zod'

export const MAX_REQUEST_CHARS = 4000
export const MAX_ATTACHMENTS = 3
export const MAX_FILE_BYTES = 4 * 1024 * 1024 // 4 MB
export const ALLOWED_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg']

export const CORE_TOPICS = [
  'Project goal',
  'Target audience',
  'Required pages or features',
  'Design and visual direction',
  'Content and assets',
  'Functional requirements',
  'Platform and technical requirements',
  'Integrations',
  'Budget',
  'Timeline',
  'Responsibilities and delivery',
]

export const BRIEF_SECTIONS = [
  { key: 'projectOverview', title: 'Project overview' },
  { key: 'projectObjectives', title: 'Project objectives' },
  { key: 'targetAudience', title: 'Target audience' },
  { key: 'scopeAndDeliverables', title: 'Scope and deliverables' },
  { key: 'featuresAndFunctionality', title: 'Features and functionality' },
  { key: 'designDirection', title: 'Design direction' },
  { key: 'contentAndAssets', title: 'Content and assets' },
  { key: 'technicalRequirements', title: 'Technical requirements' },
  { key: 'integrations', title: 'Integrations' },
  { key: 'timeline', title: 'Timeline' },
  { key: 'budgetAndResponsibilities', title: 'Budget and responsibilities' },
  { key: 'openQuestions', title: 'Open questions and unresolved decisions' },
]

export const TopicSchema = z.enum([
  'Project goal',
  'Target audience',
  'Required pages or features',
  'Design and visual direction',
  'Content and assets',
  'Functional requirements',
  'Platform and technical requirements',
  'Integrations',
  'Budget',
  'Timeline',
  'Responsibilities and delivery',
])

export const CategorySchema = z.enum(['confirmed', 'unclear', 'missing'])
export const PrioritySchema = z.enum(['high', 'medium', 'low'])

export const AttachmentInputSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  mimeType: z.enum(['application/pdf', 'image/png', 'image/jpeg']),
  size: z.number().int().positive().max(MAX_FILE_BYTES),
  base64Data: z.string().min(1),
})

export const AnalyzeRequestSchema = z.object({
  requestText: z.string().max(MAX_REQUEST_CHARS).optional().default(''),
  attachments: z.array(AttachmentInputSchema).max(MAX_ATTACHMENTS).optional().default([]),
})

export const AIItemSchema = z.object({
  topic: TopicSchema,
  category: CategorySchema,
  item: z.string().min(1).max(500),
  evidence: z.string().max(600).nullable().optional().default(null),
  sourceId: z.string().max(100).nullable().optional().default('pasted-text'),
  question: z.string().max(500).nullable().optional().default(null),
  priority: PrioritySchema.optional().default('medium'),
  isSuggestion: z.boolean().optional().default(false),
})

export const AIProjectBriefSchema = z
  .object({
    projectOverview: z.string().max(1000).optional().default(''),
    projectObjectives: z.string().max(1000).optional().default(''),
    targetAudience: z.string().max(1000).optional().default(''),
    scopeAndDeliverables: z.string().max(1500).optional().default(''),
    featuresAndFunctionality: z.string().max(1500).optional().default(''),
    designDirection: z.string().max(1000).optional().default(''),
    contentAndAssets: z.string().max(1000).optional().default(''),
    technicalRequirements: z.string().max(1000).optional().default(''),
    integrations: z.string().max(1000).optional().default(''),
    timeline: z.string().max(500).optional().default(''),
    budgetAndResponsibilities: z.string().max(1000).optional().default(''),
    openQuestions: z.string().max(2000).optional().default(''),
  })
  .optional()
  .default({})

export const AIAnalysisResponseSchema = z.object({
  suggestedTitle: z.string().min(1).max(120).optional().default('Untitled project'),
  items: z.array(AIItemSchema).min(1).max(80),
  projectBrief: AIProjectBriefSchema,
  reviewNotes: z.array(z.string().max(500)).max(20).optional().default([]),
  attachmentTexts: z
    .array(
      z.object({
        sourceId: z.string().min(1).max(100),
        extractedText: z.string().max(20000),
        extractionQuality: z.enum(['good', 'limited', 'unreadable']).optional().default('limited'),
      })
    )
    .optional()
    .default([]),
})
