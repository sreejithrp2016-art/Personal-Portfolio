// Netlify Serverless Function: Contact Form Email Delivery via Resend
// Configure RESEND_API_KEY in Netlify Environment Variables.
// Optional: CONTACT_FROM_EMAIL (defaults to Resend onboarding sender for testing/personal use).

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RECIPIENT_EMAIL = 'sreejithrp2016@gmail.com';
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateLimitMap = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip) || { count: 0, start: now };
  if (now - entry.start > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, start: now });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count += 1;
  rateLimitMap.set(ip, entry);
  return true;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  const clientIp =
    event.headers?.['x-nf-client-connection-ip'] ||
    event.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
    'unknown';

  if (!checkRateLimit(clientIp)) {
    return jsonResponse(429, {
      error: 'Too many submissions. Please wait a few minutes and try again.'
    });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON request body.' });
  }

  // Honeypot spam trap
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return jsonResponse(400, { error: 'Spam submission rejected.' });
  }

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim() : '';
  const subject = typeof payload.subject === 'string' ? payload.subject.trim() : '';
  const message = typeof payload.message === 'string' ? payload.message.trim() : '';

  if (!name || name.length > 120) {
    return jsonResponse(400, { error: 'Please enter a valid name.' });
  }
  if (!EMAIL_RE.test(email) || email.length > 180) {
    return jsonResponse(400, { error: 'Please enter a valid email address.' });
  }
  if (!subject || subject.length > 200) {
    return jsonResponse(400, { error: 'Please enter a valid subject.' });
  }
  if (!message || message.length > 5000) {
    return jsonResponse(400, { error: 'Please enter your message (max 5000 characters).' });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    return jsonResponse(503, {
      error:
        'Email delivery is not configured yet. Please add RESEND_API_KEY in Netlify Environment Variables, or email sreejithrp2016@gmail.com directly.'
    });
  }

  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';
  const timestamp = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'medium'
  });

  const emailSubject = `New Portfolio Contact – ${name}`;
  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #1a1a1a; line-height: 1.6;">
      <h2 style="margin-bottom: 12px;">New Portfolio Contact Message</h2>
      <p><strong>Visitor Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Visitor Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <p><strong>Submitted At:</strong> ${escapeHtml(timestamp)} IST</p>
      <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 16px 0;" />
      <p><strong>Message:</strong></p>
      <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendApiKey}`
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [RECIPIENT_EMAIL],
        reply_to: email,
        subject: emailSubject,
        html: htmlBody,
        text: `New Portfolio Contact Message\n\nVisitor Name: ${name}\nVisitor Email: ${email}\nSubject: ${subject}\nSubmitted At: ${timestamp} IST\n\nMessage:\n${message}`
      })
    });

    if (!res.ok) {
      return jsonResponse(502, {
        error: `Email service failed to deliver the message (HTTP ${res.status}). Please email sreejithrp2016@gmail.com directly.`
      });
    }

    return jsonResponse(200, {
      success: true,
      message: 'Thank you! Your message has been sent successfully.'
    });
  } catch {
    return jsonResponse(500, {
      error: 'Unable to reach the email service right now. Please try again later.'
    });
  }
}
