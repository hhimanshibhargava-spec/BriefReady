import { z } from 'zod'

export const MAX_REQUEST_CHARS = 4000
export const MAX_ATTACHMENTS = 3
export const MAX_FILE_BYTES = 4 * 1024 * 1024 // 4 MB
export const ALLOWED_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg']

export const CORE_TOPICS = [
  'Project goal',
  'Target audience',
  'Pages or sections',
  'Features and functionality',
  'Content and assets',
  'Design requirements',
  'Deadline',
  'Budget',
  'Contact requirements',
  'Hosting and technical requirements',
  'Responsibilities',
]

export const BRIEF_SECTIONS = [
  { key: 'projectOverview', title: 'Project overview' },
  { key: 'objectives', title: 'Objectives' },
  { key: 'targetAudience', title: 'Target audience' },
  { key: 'functionalRequirements', title: 'Functional requirements' },
  { key: 'pagesAndSections', title: 'Pages and sections' },
  { key: 'designRequirements', title: 'Design requirements' },
  { key: 'contentAndAssets', title: 'Content and assets' },
  { key: 'technicalRequirements', title: 'Technical requirements' },
  { key: 'timeline', title: 'Timeline' },
  { key: 'budget', title: 'Budget' },
  { key: 'openQuestions', title: 'Open questions' },
]

export const TopicSchema = z.enum([
  'Project goal',
  'Target audience',
  'Pages or sections',
  'Features and functionality',
  'Content and assets',
  'Design requirements',
  'Deadline',
  'Budget',
  'Contact requirements',
  'Hosting and technical requirements',
  'Responsibilities',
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
    objectives: z.string().max(1000).optional().default(''),
    targetAudience: z.string().max(1000).optional().default(''),
    functionalRequirements: z.string().max(1500).optional().default(''),
    pagesAndSections: z.string().max(1500).optional().default(''),
    designRequirements: z.string().max(1000).optional().default(''),
    contentAndAssets: z.string().max(1000).optional().default(''),
    technicalRequirements: z.string().max(1000).optional().default(''),
    timeline: z.string().max(500).optional().default(''),
    budget: z.string().max(500).optional().default(''),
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
