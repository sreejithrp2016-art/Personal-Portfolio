import { useState } from 'react';
import { createRipple } from '../utils/animations';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const [values, setValues] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(
    'Note: This static portfolio does not have a backend configured yet. Submitting will validate locally.'
  );

  const validateField = (field, val) => {
    const trimmed = val.trim();
    if (field === 'name' && !trimmed) return 'Please enter your name.';
    if (field === 'email' && !EMAIL_RE.test(trimmed)) return 'Please enter a valid email address.';
    if (field === 'subject' && !trimmed) return 'Please enter a subject.';
    if (field === 'message' && !trimmed) return 'Please enter your message.';
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const err = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {
      name: validateField('name', values.name),
      email: validateField('email', values.email),
      subject: validateField('subject', values.subject),
      message: validateField('message', values.message)
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    setNotice(
      'Form validated locally. Configure a backend (e.g., Formspree/EmailJS) or replace [YOUR EMAIL] to enable live delivery.'
    );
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
              <a href="mailto:[YOUR EMAIL]" className="contact-link-item">
                <span>
                  <strong>Email:</strong> [YOUR EMAIL]
                </span>
              </a>
              <a href="[YOUR LINKEDIN]" target="_blank" rel="noopener noreferrer" className="contact-link-item">
                <span>
                  <strong>LinkedIn:</strong> [YOUR LINKEDIN]
                </span>
              </a>
              <a href="[YOUR GITHUB]" target="_blank" rel="noopener noreferrer" className="contact-link-item">
                <span>
                  <strong>GitHub:</strong> [YOUR GITHUB]
                </span>
              </a>
              <a href="[YOUR RESUME LINK]" target="_blank" rel="noopener noreferrer" className="contact-link-item">
                <span>
                  <strong>Resume:</strong> [YOUR RESUME LINK]
                </span>
              </a>
            </div>
          </div>

          <form className="contact-form reveal reveal-right" onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Name</label>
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
                <label htmlFor="email">Email</label>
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
              <label htmlFor="subject">Subject</label>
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

            <button type="submit" className="btn btn-primary magnetic" onClick={createRipple}>
              Send Message
            </button>

            <p className="form-notice">{notice}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
