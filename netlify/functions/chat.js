// Netlify Serverless Function: Fast, Reliable AI Portfolio Assistant
// Configure GEMINI_API_KEY (recommended) or OPENAI_API_KEY in Netlify Environment Variables.

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 20;
const REQUEST_TIMEOUT_MS = 9000;
const DISCOVER_TIMEOUT_MS = 4000;
const rateLimitMap = new Map();

// Cache the last working Gemini model across warm serverless invocations
let cachedGeminiModel = 'gemini-2.5-flash-lite';

const SYSTEM_PROMPT = `You are Sreejith R.'s AI Portfolio Assistant. Answer recruiters concisely and honestly using ONLY this verified profile:

Profile: Sreejith R. | Quality Analyst / QA Engineer | Wibits Web Solutions (Oct 2024–Present) | ~2 years experience | 10+ projects tested | Kanyakumari, Tamil Nadu, India | Phone: +91 6380507577 | Email: sreejithrp2016@gmail.com | LinkedIn: https://www.linkedin.com/in/sreejith-r-96b9922a7/ | GitHub: https://github.com/sreejithrp2016-art | Resume: [View Resume](/Sreejith_R_QA_Resume.pdf) | Languages: English, Tamil, Malayalam.

Skills: Manual, Functional, Regression, Integration, UI/UX, Smoke, Sanity, Negative, Cross-browser, Mobile & Role-Based Testing; API Testing (Postman, REST, status codes, ETag/304, auth); Automation (Playwright, JS, Selenium WebDriver, Java); Performance (JMeter basics); Security (Burp Suite basics); Process/Tools (Agile/Scrum, SDLC, STLC, Test Case Design, Bug Reporting, Git, GitLab, VS Code, Chrome DevTools, MS Excel).

Projects:
- SCOLA (EdTech, Web & Mobile | Playwright, Postman, GitLab): school academic/admin workflows, role-based access, API validation, Playwright automation, defect tracking.
- 24ieye (Media Intelligence, Web | Selenium WebDriver, Postman): dashboard/search/filter/report QA, regression, API & Selenium automation.
- SmartTeach / SmartStaff / Connect (Mobile): login, OTP, forgot password, attachments, forms, cross-platform UI.

Education & Cert: BCA (2019–2022, 84%), Nesamony Memorial Christian College, Marthandam. Software Tester Trainee Certification, Srishti Innovative, Technopark, Trivandrum.

Rules: Be brief (2–4 sentences or short bullets). Never invent details. If unavailable, say so. Always include [View Resume](/Sreejith_R_QA_Resume.pdf) when asked for the resume.`;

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

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function discoverGeminiModels(apiKey) {
  try {
    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
      { method: 'GET' },
      DISCOVER_TIMEOUT_MS
    );
    if (!res.ok) return [];
    const data = await res.json();
    const available = (data.models || [])
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent') &&
          typeof m.name === 'string'
      )
      .map((m) => m.name.replace(/^models\//, ''));
    const flash = available.filter((n) => /flash/i.test(n) && !/lite|thinking|image/i.test(n));
    const fallbackFlash = available.filter((n) => /flash/i.test(n));
    return [...new Set([...flash, ...fallbackFlash, ...available])].slice(0, 3);
  } catch {
    return [];
  }
}

async function callGemini(model, apiKey, contents) {
  const res = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 320
        }
      })
    },
    REQUEST_TIMEOUT_MS
  );
  return res;
}

export async function handler(event) {
  const startedAt = Date.now();

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  const clientIp =
    event.headers?.['x-nf-client-connection-ip'] ||
    event.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
    'unknown';

  if (!checkRateLimit(clientIp)) {
    console.warn(`[chat] rate_limited ip_hash=redacted duration_ms=${Date.now() - startedAt}`);
    return jsonResponse(429, {
      error: 'Too many requests. Please wait a moment and try again.'
    });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid request body.' });
  }

  const rawMessage = typeof payload.message === 'string' ? payload.message.trim() : '';
  if (!rawMessage) {
    return jsonResponse(400, { error: 'Message cannot be empty.' });
  }
  if (rawMessage.length > 800) {
    return jsonResponse(400, { error: 'Message is too long (max 800 characters).' });
  }

  // Keep only last 6 turns to minimize token count & latency
  const history = Array.isArray(payload.history)
    ? payload.history
        .slice(-6)
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    : [];

  const geminiKey = process.env.GEMINI_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;

  if (!geminiKey && !openAiKey) {
    return jsonResponse(503, {
      error: 'The AI assistant is currently unavailable. Please try again later.'
    });
  }

  try {
    if (geminiKey) {
      const contents = [
        ...history.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content.slice(0, 800) }]
        })),
        { role: 'user', parts: [{ text: rawMessage }] }
      ];

      // Fast path: call cached model directly (0 extra discovery round trips)
      let res = await callGemini(cachedGeminiModel, geminiKey, contents);

      // Fall back to alternative Flash models if the cached model is unavailable (404/503/429)
      if (res.status === 404 || res.status === 503 || res.status === 429) {
        const staticFallbacks = ['gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'];
        const discovered = res.status === 404 ? await discoverGeminiModels(geminiKey) : [];
        const alternatives = [...new Set([...staticFallbacks, ...discovered])];

        for (const model of alternatives) {
          if (model === cachedGeminiModel) continue;
          res = await callGemini(model, geminiKey, contents);
          if (res.ok) {
            cachedGeminiModel = model;
            break;
          }
        }
      }

      if (res.status === 429) {
        console.warn(`[chat] gemini_429 model=${cachedGeminiModel} duration_ms=${Date.now() - startedAt}`);
        return jsonResponse(429, {
          error: 'The AI assistant is temporarily busy. Please try again in a few seconds.'
        });
      }

      if (!res.ok) {
        console.error(`[chat] gemini_error status=${res.status} model=${cachedGeminiModel} duration_ms=${Date.now() - startedAt}`);
        return jsonResponse(502, {
          error: "Sorry, I'm temporarily unable to respond. Please try again."
        });
      }

      const data = await res.json();
      const reply =
        data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim() || null;

      if (!reply) {
        console.error(`[chat] gemini_empty model=${cachedGeminiModel} duration_ms=${Date.now() - startedAt}`);
        return jsonResponse(502, {
          error: "Sorry, I'm temporarily unable to respond. Please try again."
        });
      }

      console.info(`[chat] ok model=${cachedGeminiModel} duration_ms=${Date.now() - startedAt}`);
      return jsonResponse(200, { reply });
    }

    // OpenAI fallback if OPENAI_API_KEY is configured instead of GEMINI_API_KEY
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.map((m) => ({ role: m.role, content: m.content.slice(0, 800) })),
      { role: 'user', content: rawMessage }
    ];

    const res = await fetchWithTimeout(
      'https://api.openai.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages,
          temperature: 0.35,
          max_tokens: 320
        })
      },
      REQUEST_TIMEOUT_MS
    );

    if (!res.ok) {
      console.error(`[chat] openai_error status=${res.status} duration_ms=${Date.now() - startedAt}`);
      return jsonResponse(502, {
        error: "Sorry, I'm temporarily unable to respond. Please try again."
      });
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim() || null;
    if (!reply) {
      return jsonResponse(502, {
        error: "Sorry, I'm temporarily unable to respond. Please try again."
      });
    }

    console.info(`[chat] ok model=gpt-4o-mini duration_ms=${Date.now() - startedAt}`);
    return jsonResponse(200, { reply });
  } catch (err) {
    const isTimeout = err?.name === 'AbortError';
    console.error(`[chat] ${isTimeout ? 'timeout' : 'exception'} duration_ms=${Date.now() - startedAt}`);
    return jsonResponse(isTimeout ? 504 : 500, {
      error: isTimeout
        ? 'The request took too long. Please try again.'
        : "Sorry, I'm temporarily unable to respond. Please try again."
    });
  }
}
