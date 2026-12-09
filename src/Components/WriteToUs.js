import React from 'react'
import './WriteToUs.css'

export default function WriteToUs() {
  return (
    <form className="write-to-us" onSubmit={(event) => event.preventDefault()}>
      <div className="write-to-us__header">
        <div>
          <p className="write-to-us__eyebrow">Project enquiry</p>
          <h2>Tell us about your next move</h2>
        </div>
        <p className="write-to-us__required"><span aria-hidden="true">*</span> Required fields</p>
      </div>

      <div className="write-to-us__fields">
        <label className="write-to-us__field">
          <span className="write-to-us__label">Full name <span aria-hidden="true">*</span></span>
          <input name="name" type="text" autoComplete="name" placeholder="e.g. Ayesha Khan" required />
        </label>
        <label className="write-to-us__field">
          <span className="write-to-us__label">Work email <span aria-hidden="true">*</span></span>
          <input name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
        </label>
        <label className="write-to-us__field write-to-us__field--message">
          <span className="write-to-us__label">How can we help? <span aria-hidden="true">*</span></span>
          <textarea name="message" rows="5" placeholder="Share a little about your goals, timeline, or challenge..." required />
          <span className="write-to-us__hint">A brief overview helps us connect you with the right team.</span>
        </label>
      </div>

      <div className="write-to-us__actions">
        <p>We typically respond within one business day.</p>
        <button type="submit">Send message <span aria-hidden="true">→</span></button>
      </div>
    </form>
  )
}
