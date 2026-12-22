import { useState } from 'react';
import { createRipple } from '../utils/animations';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const [values, setValues] = useState({ name: '', email: '', subject: '', message: '', website: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  const validateField = (field, val) => {
    const trimmed = val.trim();
    if (field === 'name' && !trimmed) return 'Please enter your name.';
    if (field === 'email' && !EMAIL_RE.test(trimmed)) return 'Please enter a valid email address.';
    if (field === 'subject' && !trimmed) return 'Please enter a subject.';
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const err = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
    if (status.type !== 'idle') {
      setStatus({ type: 'idle', message: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    // Immediately clear any previous success/error message on every submission attempt
    setStatus({ type: 'idle', message: '' });

    const nextErrors = {
      name: validateField('name', values.name),
      email: validateField('email', values.email),
      subject: validateField('subject', values.subject)
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);

    try {
      const res = await fetch('/.netlify/functions/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          website: values.website
        })
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : {};

      if (!res.ok || !contentType.includes('application/json') || !data.success) {
        setStatus({
          type: 'error',
          message:
            data.error ||
            'Unable to send message right now. Please try again later or email sreejithrp2016@gmail.com directly.'
        });
      } else {
        setStatus({
          type: 'success',
          message: data.message || 'Thank you! Your message has been sent successfully.'
        });
        setValues({ name: '', email: '', subject: '', message: '', website: '' });
        setErrors({});
      }
    } catch {
      setStatus({
        type: 'error',
        message: 'Network error while sending your message. Please email sreejithrp2016@gmail.com directly.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">05 / Contact</span>
          <h2 className="section-title">Let&apos;s Build Better Software.</h2>
        </div>

        <div className="contact-grid">
          <div className="contact-info-card reveal reveal-left">
            <div className="availability-pill" style={{ marginBottom: '18px' }}>
              <span className="status-dot" />
              <span>Open to QA Engineer Opportunities</span>
            </div>
            <h3 className="card-title">Get in Touch</h3>
            <p className="card-text">
              Looking for a detail-oriented QA Engineer or Quality Analyst? Reach out directly via email or connect on LinkedIn and GitHub.
            </p>

            <div className="contact-links">
              <a
                href="mailto:sreejithrp2016@gmail.com"
                className="contact-link-item"
                title="Send an email to sreejithrp2016@gmail.com"
              >
                <span className="contact-link-left">
                  <svg className="contact-link-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span className="contact-link-text">
                    <strong>Email:</strong> sreejithrp2016@gmail.com
                  </span>
                </span>
                <svg className="contact-link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>

              <a
                href="tel:+916380507577"
                className="contact-link-item"
                title="Call +91 6380507577"
              >
                <span className="contact-link-left">
                  <svg className="contact-link-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span className="contact-link-text">
                    <strong>Phone:</strong> +91 6380507577
                  </span>
                </span>
                <svg className="contact-link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>

              <a
                href="https://www.google.com/maps/search/?api=1&query=8.390028%2C77.290944"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link-item"
                title="View Kanyakumari, Tamil Nadu on Google Maps"
              >
                <span className="contact-link-left">
                  <svg className="contact-link-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span className="contact-link-text">
                    <strong>Location:</strong> Kanyakumari, Tamil Nadu
                  </span>
                </span>
                <svg className="contact-link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>

              <a
                href="https://www.linkedin.com/in/sreejith-r-96b9922a7/"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link-item"
                title="Open LinkedIn profile in a new tab"
              >
                <span className="contact-link-left">
                  <svg className="contact-link-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <span className="contact-link-text">
                    <strong>LinkedIn:</strong> linkedin.com/in/sreejith-r-96b9922a7
                  </span>
                </span>
                <svg className="contact-link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>

              <a
                href="https://github.com/sreejithrp2016-art"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link-item"
                title="Open GitHub profile in a new tab"
              >
                <span className="contact-link-left">
                  <svg className="contact-link-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <span className="contact-link-text">
                    <strong>GitHub:</strong> github.com/sreejithrp2016-art
                  </span>
                </span>
                <svg className="contact-link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>

              <a
                href="/Sreejith_R_QA_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link-item"
                title="Preview Resume PDF in a new tab"
              >
                <span className="contact-link-left">
                  <svg className="contact-link-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                  <span className="contact-link-text">
                    <strong>Resume:</strong> Sreejith R — QA Resume (PDF)
                  </span>
                </span>
                <svg className="contact-link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>
            </div>
          </div>

          <form className="contact-form reveal reveal-right" onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">
                  Name <span className="required-star" aria-hidden="true">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={values.name}
                  onChange={handleChange}
                  className={`form-control ${errors.name ? 'invalid' : ''}`}
                  placeholder="Your name"
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="email">
                  Email <span className="required-star" aria-hidden="true">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={values.email}
                  onChange={handleChange}
                  className={`form-control ${errors.email ? 'invalid' : ''}`}
                  placeholder="you@example.com"
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="subject">
                Subject <span className="required-star" aria-hidden="true">*</span>
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={values.subject}
                onChange={handleChange}
                className={`form-control ${errors.subject ? 'invalid' : ''}`}
                placeholder="QA Engineer Opportunity"
              />
              {errors.subject && <span className="form-error">{errors.subject}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={values.message}
                onChange={handleChange}
                className={`form-control ${errors.message ? 'invalid' : ''}`}
                placeholder="Tell me about the role or project..."
              />
              {errors.message && <span className="form-error">{errors.message}</span>}
            </div>

            <div style={{ display: 'none' }} aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                type="text"
                id="website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary magnetic"
              onClick={createRipple}
              disabled={submitting}
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>

            {status.message && (
              <p
                className={`form-notice ${
                  status.type === 'success'
                    ? 'form-notice-success'
                    : status.type === 'error'
                    ? 'form-notice-error'
                    : ''
                }`}
                role="status"
              >
                {status.message}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
