import {
  ALLOWED_MIME_TYPES,
  AnalyzeRequestSchema,
  MAX_FILE_BYTES,
} from '../lib/schema.js'
import { extractPdfText } from '../lib/pdf.js'
import { checkRateLimit } from '../lib/rateLimit.js'
import { analyzeWithGemini } from '../lib/gemini.js'
import { verifyAndAssembleAnalysis } from '../lib/evidence.js'

function sendJson(res, statusCode, body) {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body
  }
  const chunks = []
  let totalBytes = 0
  const maxBodyBytes = 12 * 1024 * 1024 // 12 MB ceiling for base64 attachments

  for await (const chunk of req) {
    totalBytes += chunk.length
    if (totalBytes > maxBodyBytes) {
      const err = new Error('Request payload is too large.')
      err.status = 413
      throw err
    }
    chunks.push(chunk)
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw) return {}
  return JSON.parse(raw)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method not allowed. Use POST.' })
  }

  const forwarded = req.headers['x-forwarded-for']
  const clientId =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null) ||
    req.socket?.remoteAddress ||
    'unknown'

  const rate = checkRateLimit(clientId)
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds))
    return sendJson(res, 429, {
      error: `Too many analysis requests. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
      code: 'RATE_LIMITED',
    })
  }

  let body
  try {
    body = await readJsonBody(req)
  } catch (err) {
    if (err.status === 413) {
      return sendJson(res, 413, { error: err.message, code: 'PAYLOAD_TOO_LARGE' })
    }
    return sendJson(res, 400, { error: 'Invalid JSON request body.', code: 'BAD_JSON' })
  }

  const parsed = AnalyzeRequestSchema.safeParse(body)
  if (!parsed.success) {
    return sendJson(res, 400, {
      error: 'Please check your input. Maximum 4,000 characters and up to 3 supported files (PDF, PNG, JPG, JPEG, max 4 MB each).',
      code: 'VALIDATION_ERROR',
    })
  }

  const { requestText, attachments } = parsed.data

  if (!requestText.trim() && attachments.length === 0) {
    return sendJson(res, 400, {
      error: 'Paste a client request or attach a PDF/screenshot before analysing.',
      code: 'EMPTY_REQUEST',
    })
  }

  // Prepare source-aware records without logging raw content
  const preparedAttachments = []
  const sources = []
  const extractionWarnings = []

  if (requestText.trim()) {
    sources.push({
      id: 'pasted-text',
      name: 'Pasted request',
      type: 'text',
      extractedText: requestText,
      extractionQuality: 'good',
      warning: null,
    })
  }

  for (const att of attachments) {
    if (!ALLOWED_MIME_TYPES.includes(att.mimeType)) {
      return sendJson(res, 400, {
        error: `Unsupported file type for "${att.name}". Allowed types: PDF, PNG, JPG, JPEG.`,
        code: 'UNSUPPORTED_FILE',
      })
    }

    const buffer = Buffer.from(att.base64Data, 'base64')
    if (buffer.length > MAX_FILE_BYTES) {
      return sendJson(res, 400, {
        error: `"${att.name}" exceeds the 4 MB file size limit.`,
        code: 'FILE_TOO_LARGE',
      })
    }

    if (att.mimeType === 'application/pdf') {
      const pdfInfo = await extractPdfText(buffer)
      if (pdfInfo.warning) {
        extractionWarnings.push(`${att.name}: ${pdfInfo.warning}`)
      }
      preparedAttachments.push({
        id: att.id,
        name: att.name,
        mimeType: att.mimeType,
        size: buffer.length,
        extractedText: pdfInfo.text,
        extractionQuality: pdfInfo.quality,
        sendAsInlineData: pdfInfo.quality !== 'good',
        base64Data: pdfInfo.quality !== 'good' ? att.base64Data : null,
      })
      sources.push({
        id: att.id,
        name: att.name,
        type: 'pdf',
        extractedText: pdfInfo.text,
        extractionQuality: pdfInfo.quality,
        warning: pdfInfo.warning,
      })
    } else {
      // Image screenshot: sent to Gemini multimodal input
      preparedAttachments.push({
        id: att.id,
        name: att.name,
        mimeType: att.mimeType,
        size: buffer.length,
        extractedText: '',
        extractionQuality: 'limited',
        sendAsInlineData: true,
        base64Data: att.base64Data,
      })
      sources.push({
        id: att.id,
        name: att.name,
        type: 'image',
        extractedText: '',
        extractionQuality: 'limited',
        warning:
          'Text from screenshots is transcribed via Gemini vision. Double-check quotes against the original image.',
      })
    }
  }

  let aiResult
  try {
    aiResult = await analyzeWithGemini({
      requestText,
      attachments: preparedAttachments,
    })
  } catch (err) {
    const status = err.status || 500
    return sendJson(res, status, {
      error: err.message || 'Analysis failed. Please try again.',
      code: err.code || (err.isRateLimit ? 'RATE_LIMITED' : 'ANALYSIS_FAILED'),
    })
  }

  // Merge AI-transcribed text for images / scanned PDFs into source map
  if (Array.isArray(aiResult.attachmentTexts)) {
    for (const trans of aiResult.attachmentTexts) {
      const target = sources.find((s) => s.id === trans.sourceId)
      if (target && !target.extractedText && trans.extractedText) {
        target.extractedText = trans.extractedText
        target.extractionQuality = trans.extractionQuality || 'limited'
      }
    }
  }

  const verified = verifyAndAssembleAnalysis({
    aiResult: {
      ...aiResult,
      reviewNotes: [...extractionWarnings, ...(aiResult.reviewNotes || [])],
    },
    sources,
  })

  return sendJson(res, 200, {
    ...verified,
    sources: sources.map((s) => ({
      id: s.id,
      name: s.name,
      type: s.type,
      extractedText: s.extractedText,
      extractionQuality: s.extractionQuality,
      warning: s.warning,
    })),
    analyzedAt: new Date().toISOString(),
  })
}
