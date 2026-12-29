import { extractText, getDocumentProxy } from 'unpdf'

/**
 * Extracts text from a PDF buffer using unpdf (serverless-safe pdfjs build).
 * Returns extraction quality so downstream verification can refuse to treat
 * unreadable/scanned PDFs as verified text sources.
 */
export async function extractPdfText(buffer) {
  try {
    const uint8 = new Uint8Array(buffer)
    const pdf = await getDocumentProxy(uint8)
    const result = await extractText(pdf, { mergePages: true })
    const rawText = typeof result?.text === 'string' ? result.text.trim() : ''
    const totalPages = typeof result?.totalPages === 'number' ? result.totalPages : 1

    if (!rawText) {
      return {
        text: '',
        totalPages,
        quality: 'unreadable',
        warning:
          'No selectable text was found in this PDF. It may be scanned or image-based; visual analysis will be attempted.',
      }
    }

    if (rawText.length < 40) {
      return {
        text: rawText,
        totalPages,
        quality: 'limited',
        warning:
          'Only a small amount of selectable text was extracted from this PDF. Visual review is recommended.',
      }
    }

    return {
      text: rawText,
      totalPages,
      quality: 'good',
      warning: null,
    }
  } catch {
    return {
      text: '',
      totalPages: 0,
      quality: 'unreadable',
      warning: 'Could not extract readable text from this PDF file. The file may be corrupted or password-protected.',
    }
  }
}
