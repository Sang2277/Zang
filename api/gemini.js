// Serverless function: proxies requests to the Gemini API.
// The Gemini API key lives only in the server environment variable
// GEMINI_API_KEY — it is never sent to or stored in the browser.
//
// Deploy target: Vercel (Node.js serverless function).
// Set GEMINI_API_KEY in your Vercel project's Environment Variables.

const ALLOWED_MODELS = new Set([
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite',
]);
const DEFAULT_MODEL = 'gemini-3-flash-preview';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      body = {};
    }
  }
  const { prompt, model, temperature } = body || {};

  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'prompt is required' });
    return;
  }

  const useModel = ALLOWED_MODELS.has(model) ? model : DEFAULT_MODEL;
  const useTemperature = typeof temperature === 'number' ? temperature : 0.4;

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${useModel}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          tools: [{ google_search: {} }],
          generationConfig: { temperature: useTemperature },
        }),
      }
    );

    const data = await upstream.json();

    if (!upstream.ok) {
      const message =
        (data && data.error && data.error.message) || `Gemini API error (HTTP ${upstream.status})`;
      res.status(upstream.status).json({ error: message });
      return;
    }

    const text =
      (data.candidates &&
        data.candidates[0] &&
        data.candidates[0].content &&
        data.candidates[0].content.parts.map((p) => p.text || '').join('')) ||
      '';

    res.status(200).json({ text });
  } catch (err) {
    res.status(500).json({ error: String((err && err.message) || err) });
  }
};
