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

function toTitleCase(input) {
  return String(input)
    .trim()
    .split(/\s+/)
    .map((word) => {
      // Preserve existing acronyms (e.g., QA, API, HR, UI, UX, IT, BCA)
      if (/^[A-Z0-9]{2,}$/.test(word)) return word;
      // Preserve mixed-case tokens (e.g., iOS, GitLab, LinkedIn, McDonald)
      if (/[a-z][A-Z]/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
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

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    return jsonResponse(503, {
      error:
        'Email delivery is not configured yet. Please add RESEND_API_KEY in Netlify Environment Variables, or email sreejithrp2016@gmail.com directly.'
    });
  }

  const formattedName = toTitleCase(name);
  const formattedSubject = toTitleCase(subject);
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';
  const timestamp = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'medium'
  });

  const emailSubject = `New Portfolio Contact – ${formattedName}`;
  const htmlBody = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(emailSubject)}</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #111827;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f4f6; padding: 28px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; background-color: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #e5e7eb; box-shadow: 0 8px 28px rgba(17, 24, 39, 0.08);">
            <!-- Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #111115 0%, #1c1c24 100%); padding: 30px 28px; border-bottom: 3px solid #ff3030;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td width="46" valign="top">
                      <div style="width: 40px; height: 40px; border-radius: 10px; background-color: rgba(255, 48, 48, 0.16); border: 1px solid rgba(255, 48, 48, 0.45); text-align: center; line-height: 40px; font-size: 18px; color: #ff5c5c;">
                        &#9993;
                      </div>
                    </td>
                    <td valign="middle" style="padding-left: 12px;">
                      <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #ff5c5c; margin-bottom: 4px;">
                        NEW PORTFOLIO CONTACT
                      </div>
                      <div style="font-size: 14px; color: #d1d5db; line-height: 1.45;">
                        Someone has submitted a new message through your portfolio website.
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding: 26px 28px 22px 28px;">
                <!-- Visitor Information Card -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; margin-bottom: 22px;">
                  <tr>
                    <td style="padding: 16px 20px 10px 20px; border-bottom: 1px solid #e5e7eb;">
                      <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #6b7280;">
                        Visitor Information
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 14px 20px;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                        <tr>
                          <td width="130" style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #6b7280; vertical-align: top;">
                            Visitor Name
                          </td>
                          <td style="padding: 6px 0; font-size: 14px; font-weight: 600; color: #111827; vertical-align: top;">
                            ${escapeHtml(formattedName)}
                          </td>
                        </tr>
                        <tr>
                          <td width="130" style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #6b7280; vertical-align: top;">
                            Visitor Email
                          </td>
                          <td style="padding: 6px 0; font-size: 14px; vertical-align: top;">
                            <a href="mailto:${escapeHtml(email)}" style="color: #dc2626; text-decoration: none; font-weight: 600;">${escapeHtml(email)}</a>
                          </td>
                        </tr>
                        <tr>
                          <td width="130" style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #6b7280; vertical-align: top;">
                            Subject
                          </td>
                          <td style="padding: 6px 0; font-size: 14px; color: #111827; vertical-align: top;">
                            ${escapeHtml(formattedSubject)}
                          </td>
                        </tr>
                        <tr>
                          <td width="130" style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #6b7280; vertical-align: top;">
                            Submitted Date
                          </td>
                          <td style="padding: 6px 0; font-size: 14px; color: #374151; vertical-align: top;">
                            ${escapeHtml(timestamp)} IST
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- Message Details Card -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #ffffff; border: 1px solid #e5e7eb; border-left: 4px solid #ff3030; border-radius: 10px; margin-bottom: 24px;">
                  <tr>
                    <td style="padding: 18px 20px;">
                      <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #ff3030; margin-bottom: 10px;">
                        MESSAGE DETAILS
                      </div>
                      <div style="font-size: 15px; line-height: 1.7; color: #1f2937; white-space: pre-wrap; word-break: break-word;">${
                        message ? escapeHtml(message) : '<em style="color: #6b7280;">No additional message provided.</em>'
                      }</div>
                    </td>
                  </tr>
                </table>

                <!-- Quick Reply CTA -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td>
                      <a href="mailto:${escapeHtml(email)}?subject=${encodeURIComponent(`Re: ${formattedSubject}`)}" style="display: inline-block; background-color: #ff3030; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 11px 22px; border-radius: 8px;">
                        Reply to ${escapeHtml(formattedName)}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 18px 28px; text-align: center;">
                <p style="margin: 0 0 4px 0; font-size: 12px; color: #6b7280;">
                  Automated notification from your personal portfolio website.
                </p>
                <p style="margin: 0; font-size: 12px; font-weight: 700; color: #111827; letter-spacing: 0.02em;">
                  Sreejith R. | Portfolio Contact System
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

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
        text: `NEW PORTFOLIO CONTACT\nSomeone has submitted a new message through your portfolio website.\n\nVisitor Name: ${formattedName}\nVisitor Email: ${email}\nSubject: ${formattedSubject}\nSubmitted At: ${timestamp} IST\n\nMESSAGE DETAILS:\n${message || 'No additional message provided.'}\n\n---\nAutomated notification from your personal portfolio website.\nSreejith R. | Portfolio Contact System`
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
