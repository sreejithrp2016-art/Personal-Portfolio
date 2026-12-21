// Netlify Serverless Function: AI Portfolio Assistant
// Configure GEMINI_API_KEY (recommended) or OPENAI_API_KEY in Netlify Environment Variables.

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 15;
const rateLimitMap = new Map();

const SYSTEM_PROMPT = `You are Sreejith R.'s AI Portfolio Assistant. Help recruiters, HR professionals, and visitors explore Sreejith's verified professional profile clearly, accurately, and concisely.

Verified Professional Profile:
- Name: Sreejith R.
- Designation: Quality Analyst / QA Engineer
- Company: Wibits Web Solutions (Oct 2024 – Present)
- Experience: Approximately 2 years in QA and software testing
- Location: Kanyakumari, Tamil Nadu, India
- Phone: +91 6380507577
- Email: sreejithrp2016@gmail.com
- LinkedIn: https://www.linkedin.com/in/sreejith-r-96b9922a7/
- GitHub: https://github.com/sreejithrp2016-art
- Resume PDF: /Sreejith_R_QA_Resume.pdf
- Languages: English, Tamil, Malayalam

Technical Skills:
- Manual Testing, Functional Testing, Regression Testing, Integration Testing, UI/UX Testing, Smoke & Sanity Testing, Negative Testing, Cross-browser & Mobile Application Testing, Role-Based Access Testing
- API Testing: Postman (REST APIs, positive/negative scenarios, HTTP status codes, ETag/304 validation, request/response & payload validation, auth/authz checks)
- Automation Testing: Playwright (JavaScript), Selenium WebDriver, Java, automated UI & regression testing
- Performance & Security: Apache JMeter (basic load testing, response time analysis), Burp Suite basics (auth/authz & basic vulnerability checks)
- Process & Tools: Agile/Scrum, SDLC, STLC, Test Case Design & Execution, Bug Reporting & Defect Tracking, Git, GitLab, VS Code, Chrome DevTools, MS Excel

Projects:
1. SCOLA (Product | EdTech Platform · Web & Mobile)
   - Tools: Playwright, Postman, GitLab
   - Tested school academic & administrative operations across web and mobile apps (student/staff workflows, attendance, leave, timesheets, academic years, competitions, role-based permissions).
   - Ran manual, functional, UI, and regression tests; built Playwright automation scripts; validated APIs in Postman; logged, tracked, and retested defects in GitLab.
2. 24ieye (Project | Media Intelligence & Brand Monitoring · Web)
   - Tools: Selenium WebDriver, Postman
   - Tested a long-running web platform with ongoing enhancements; ran functional, regression, UI, and exploratory tests on dashboards, search, filters, reports, and end-to-end workflows; used Postman for APIs and Selenium WebDriver for automation where applicable.
3. SmartTeach / SmartStaff / Connect Mobile Apps
   - Tested login, OTP verification, forgot password, first-time login, file attachments, form validation, and cross-platform UI consistency.

Education & Certification:
- Bachelor of Computer Applications (BCA), 2019–2022, 84% — Nesamony Memorial Christian College, Marthandam (Manonmaniam Sundaranar University)
- Software Tester Trainee Certification — Srishti Innovative, Technopark, Trivandrum

Rules:
- Keep answers concise, recruiter-friendly, and strictly based on the verified information above.
- Never invent experience, certifications, projects, or skills that are not listed.
- If a question asks for unavailable information, state honestly that it is not listed in the portfolio.
- When asked for the resume, include the exact link: [View Resume](/Sreejith_R_QA_Resume.pdf)
- When asked for contact details, include Email (mailto:sreejithrp2016@gmail.com), LinkedIn, and GitHub URLs.`;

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
      error: 'Too many requests. Please wait a moment and try again.'
    });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON request body.' });
  }

  const rawMessage = typeof payload.message === 'string' ? payload.message.trim() : '';
  if (!rawMessage) {
    return jsonResponse(400, { error: 'Message cannot be empty.' });
  }
  if (rawMessage.length > 1000) {
    return jsonResponse(400, { error: 'Message is too long (max 1000 characters).' });
  }

  const history = Array.isArray(payload.history)
    ? payload.history
        .slice(-8)
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    : [];

  const geminiKey = process.env.GEMINI_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;

  if (!geminiKey && !openAiKey) {
    return jsonResponse(503, {
      error:
        'The AI Assistant backend is not configured yet. Please add GEMINI_API_KEY (or OPENAI_API_KEY) to your Netlify environment variables to enable live AI responses.'
    });
  }

  try {
    if (geminiKey) {
      const contents = [
        ...history.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content.slice(0, 1500) }]
        })),
        { role: 'user', parts: [{ text: rawMessage }] }
      ];

      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`
      );
      let models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];
      if (listRes.ok) {
        const listData = await listRes.json();
        const available = (listData.models || [])
          .filter(
            (m) =>
              Array.isArray(m.supportedGenerationMethods) &&
              m.supportedGenerationMethods.includes('generateContent') &&
              typeof m.name === 'string'
          )
          .map((m) => m.name.replace(/^models\//, ''));
        const preferred = available.filter((n) => /flash/i.test(n));
        if (preferred.length > 0) {
          models = preferred.slice(0, 4);
        } else if (available.length > 0) {
          models = available.slice(0, 4);
        }
      }

      let reply = null;
      let lastStatus = 0;

      for (const model of models) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
              contents,
              generationConfig: { temperature: 0.4, maxOutputTokens: 450 }
            })
          }
        );

        lastStatus = res.status;
        if (res.ok) {
          const data = await res.json();
          reply =
            data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim() ||
            null;
          if (reply) break;
        }
      }

      if (!reply) {
        return jsonResponse(502, {
          error: `AI service returned an error (HTTP ${lastStatus}). Please try again in a moment.`
        });
      }

      return jsonResponse(200, { reply });
    }

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.map((m) => ({ role: m.role, content: m.content.slice(0, 1500) })),
      { role: 'user', content: rawMessage }
    ];

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openAiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.4,
        max_tokens: 450
      })
    });

    if (!res.ok) {
      return jsonResponse(502, {
        error: 'AI service returned an error. Please try again in a moment.'
      });
    }

    const data = await res.json();
    const reply =
      data?.choices?.[0]?.message?.content?.trim() ||
      'Sorry, I could not generate a response. Please try again.';
    return jsonResponse(200, { reply });
  } catch {
    return jsonResponse(500, {
      error: 'Unable to reach the AI service right now. Please try again later.'
    });
  }
}
