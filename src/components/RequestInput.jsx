import { useId, useRef, useState } from 'react'
import { formatFileSize, readFileAsBase64 } from '../utils/formatters.js'

const MAX_CHARACTERS = 4000
const MAX_ATTACHMENTS = 3
const MAX_FILE_BYTES = 4 * 1024 * 1024
const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg']

const EXAMPLE_REQUEST =
  'I want a modern website for my jewellery business. It should look attractive, showcase my products and launch quickly. I also want customers to contact me.'

const CONTRADICTION_REQUEST =
  "I need a simple one-page website for my bakery, with a separate page for each cake. Customers should order online, but I don't want any payments on the site. I need it ASAP, though there's no rush."

function RequestInput({
  requestText,
  attachments,
  isAnalyzing,
  errorMessage,
  onTextChange,
  onAttachmentsChange,
  onClear,
  onSubmit,
}) {
  const [fileError, setFileError] = useState(null)
  const fileInputRef = useRef(null)
  const textareaId = useId()
  const counterId = useId()
  const hintId = useId()

  const characterCount = requestText.length
  const isNearLimit = characterCount >= MAX_CHARACTERS * 0.9 && characterCount < MAX_CHARACTERS
  const isAtLimit = characterCount >= MAX_CHARACTERS

  const counterClassName = [
    'char-counter',
    isNearLimit ? 'is-near-limit' : '',
    isAtLimit ? 'is-at-limit' : '',
  ]
    .filter(Boolean)
    .join(' ')

  async function handleFileSelect(event) {
    setFileError(null)
    const files = Array.from(event.target.files || [])
    event.target.value = ''

    if (files.length === 0) return

    if (attachments.length + files.length > MAX_ATTACHMENTS) {
      setFileError(`You can attach up to ${MAX_ATTACHMENTS} files per analysis.`)
      return
    }

    const nextItems = []
    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setFileError(
          `"${file.name}" is not supported. Please upload PDF, PNG, JPG, or JPEG files.`
        )
        return
      }
      if (file.size > MAX_FILE_BYTES) {
        setFileError(`"${file.name}" exceeds the 4 MB limit.`)
        return
      }
      if (file.size === 0) {
        setFileError(`"${file.name}" appears to be empty.`)
        return
      }
      try {
        const base64Data = await readFileAsBase64(file)
        nextItems.push({
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type,
          size: file.size,
          base64Data,
        })
      } catch (err) {
        setFileError(err.message || `Could not read "${file.name}".`)
        return
      }
    }

    onAttachmentsChange([...attachments, ...nextItems])
  }

  function handleRemoveAttachment(id) {
    setFileError(null)
    onAttachmentsChange(attachments.filter((att) => att.id !== id))
  }

  const canSubmit = !isAnalyzing && (requestText.trim().length > 0 || attachments.length > 0)

  return (
    <div id="request-input">
      <form className="request-form" onSubmit={onSubmit} noValidate>
        <div className="request-label-row">
          <label htmlFor={textareaId} className="request-label">
            Client project request
          </label>
          <span id={hintId} className="request-hint">
            Emails, chat messages, rough notes, PDFs, or screenshots.
          </span>
        </div>

        <textarea
          id={textareaId}
          name="projectRequest"
          className="request-textarea"
          value={requestText}
          onChange={(e) => onTextChange(e.target.value.slice(0, MAX_CHARACTERS))}
          maxLength={MAX_CHARACTERS}
          placeholder="Paste your client's email, chat message, or meeting notes here…"
          aria-describedby={`${hintId} ${counterId}`}
          disabled={isAnalyzing}
        />

        {attachments.length > 0 && (
          <ul className="attachment-list" aria-label="Selected attachments">
            {attachments.map((att) => (
              <li key={att.id} className="attachment-chip">
                <span className="attachment-type">
                  {att.mimeType === 'application/pdf' ? 'PDF' : 'IMG'}
                </span>
                <span className="attachment-name" title={att.name}>
                  {att.name}
                </span>
                <span className="attachment-size">{formatFileSize(att.size)}</span>
                <button
                  type="button"
                  className="attachment-remove"
                  onClick={() => handleRemoveAttachment(att.id)}
                  aria-label={`Remove ${att.name}`}
                  disabled={isAnalyzing}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="form-toolbar">
          <div className="upload-controls">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
              multiple
              onChange={handleFileSelect}
              className="sr-only"
              aria-label="Upload PDF or screenshot attachments"
              disabled={isAnalyzing || attachments.length >= MAX_ATTACHMENTS}
            />
            <button
              type="button"
              className="btn-upload"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing || attachments.length >= MAX_ATTACHMENTS}
            >
              Attach PDF / screenshot
            </button>
            <span className="upload-limit-note">
              Up to {MAX_ATTACHMENTS} files · PDF, PNG, JPG · max 4 MB
            </span>
          </div>

          <span id={counterId} className={counterClassName} aria-live="polite">
            {characterCount.toLocaleString()} / {MAX_CHARACTERS.toLocaleString()} characters
          </span>
        </div>

        <div className="form-footer">
          <div className="quick-examples">
            <span className="quick-label">Try:</span>
            <button
              type="button"
              className="btn-text-link"
              onClick={() => onTextChange(EXAMPLE_REQUEST)}
              disabled={isAnalyzing}
            >
              Jewellery site
            </button>
            <span aria-hidden="true" className="quick-sep">
              ·
            </span>
            <button
              type="button"
              className="btn-text-link"
              onClick={() => onTextChange(CONTRADICTION_REQUEST)}
              disabled={isAnalyzing}
            >
              Contradictory bakery
            </button>
          </div>

          <div className="form-actions">
            {(requestText.length > 0 || attachments.length > 0) && (
              <button
                type="button"
                className="btn-clear"
                onClick={() => {
                  setFileError(null)
                  onClear()
                }}
                disabled={isAnalyzing}
              >
                Clear
              </button>
            )}
            <button type="submit" className="btn-primary" disabled={!canSubmit}>
              {isAnalyzing ? 'Analysing request…' : 'Analyse request'}
            </button>
          </div>
        </div>

        {(fileError || errorMessage) && (
          <div className="form-feedback is-warning" role="alert">
            {fileError || errorMessage}
          </div>
        )}

        <p className="privacy-notice">
          <strong>Privacy notice:</strong> Submitted text and attachments are sent to Google
          Gemini for analysis and are not permanently stored on our server. Please use fictional
          or anonymised text unless you are comfortable with Gemini&apos;s data terms. Your saved
          history stays locally in this browser (IndexedDB).
        </p>
      </form>
    </div>
  )
}

export default RequestInput
