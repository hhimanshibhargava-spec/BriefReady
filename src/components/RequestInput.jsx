import { useId, useState } from 'react'

const MAX_CHARACTERS = 4000

const EXAMPLE_REQUEST = `Hi! We're looking to refresh our bakery's website before autumn. Right now it feels dated and people can't easily see our weekend menu or place catering enquiries.

We'd love something warm and modern that works well on phones. Ideally it should have our menu, a story page, and a way for customers to ask about custom cakes. We have some photos from last year, though we might need new ones. Let us know what you think and roughly how long it would take—our busy season starts in October.`

function RequestInput() {
  const [requestText, setRequestText] = useState('')
  const [feedback, setFeedback] = useState(null)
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

  function handleChange(event) {
    setRequestText(event.target.value.slice(0, MAX_CHARACTERS))
    if (feedback) {
      setFeedback(null)
    }
  }

  function handleUseExample() {
    setRequestText(EXAMPLE_REQUEST)
    setFeedback(null)
  }

  function handleClear() {
    setRequestText('')
    setFeedback(null)
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!requestText.trim()) {
      setFeedback({
        type: 'warning',
        message: 'Paste a client request or try the example below before analysing.',
      })
      return
    }

    setFeedback({
      type: 'info',
      message:
        'Your request is ready. Brief analysis and the structured results view will be connected in the next step.',
    })
  }

  return (
    <div>
      <form className="request-form" onSubmit={handleSubmit} noValidate>
        <div className="request-label-row">
          <label htmlFor={textareaId} className="request-label">
            Client project request
          </label>
          <span id={hintId} className="request-hint">
            Emails, chat messages, or rough meeting notes all work.
          </span>
        </div>

        <textarea
          id={textareaId}
          name="projectRequest"
          className="request-textarea"
          value={requestText}
          onChange={handleChange}
          maxLength={MAX_CHARACTERS}
          placeholder="Paste your client's message here…"
          aria-describedby={`${hintId} ${counterId}`}
        />

        <div className="form-footer">
          <span id={counterId} className={counterClassName} aria-live="polite">
            {characterCount.toLocaleString()} / {MAX_CHARACTERS.toLocaleString()} characters
          </span>

          <div className="form-actions">
            {requestText.length > 0 && (
              <button type="button" className="btn-clear" onClick={handleClear}>
                Clear
              </button>
            )}
            <button
              type="submit"
              className="btn-primary"
              disabled={!requestText.trim()}
            >
              Analyse request
            </button>
          </div>
        </div>

        {feedback && (
          <p
            className={`form-feedback${feedback.type === 'warning' ? ' is-warning' : ''}`}
            role="status"
          >
            {feedback.message}
          </p>
        )}
      </form>

      <div className="example-row" aria-label="Example client request">
        <div className="example-copy">
          <span className="example-label">Try an example</span>
          <p className="example-snippet">
            “We’re looking to refresh our bakery’s website before autumn. People can’t easily see
            our weekend menu or place catering enquiries…”
          </p>
        </div>
        <button type="button" className="btn-example" onClick={handleUseExample}>
          Use example
        </button>
      </div>
    </div>
  )
}

export default RequestInput
