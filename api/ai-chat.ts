// Serverless API handler that checks Gemini availability, queries Gemini 2.5 Flash with registry context, and records telemetry metrics.
import { metric } from '@vercel/functions';

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface AiChatRequestBody {
  messages?: ChatTurn[];
  registryContext?: string;
}

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

function getServerApiKey(): string {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  return env?.GEMINI_API_KEY?.trim() || env?.GOOGLE_GENERATIVE_AI_API_KEY?.trim() || '';
}

export async function GET(): Promise<Response> {
  const serverConfigured = Boolean(getServerApiKey());
  return Response.json({
    configured: serverConfigured,
    model: GEMINI_MODEL,
  });
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();

  try {
    const body = (await request.json().catch(() => null)) as AiChatRequestBody | null;
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      metric('ai_chat.requests', 1, { outcome: 'bad_request', mode: 'validation' });
      return Response.json({ error: 'Missing messages payload.' }, { status: 400 });
    }

    const headerKey = request.headers.get('x-gemini-api-key')?.trim() || '';
    const apiKey = getServerApiKey() || headerKey;

    if (!apiKey) {
      metric('ai_chat.requests', 1, { outcome: 'unconfigured', mode: 'fallback' });
      return Response.json({
        mode: 'unconfigured',
        model: GEMINI_MODEL,
        message: 'No GEMINI_API_KEY configured.',
      });
    }

    const safeHistory = body.messages.slice(-10).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '').slice(0, 2000) }],
    }));

    const contextBlock = String(body.registryContext || '').slice(0, 14000);

    const systemInstruction = {
      parts: [
        {
          text: [
            'You are FileSure AI, a corporate intelligence assistant for Chartered Accountants (CAs), corporate lawyers, and founders using the FileSure Corporate Registry.',
            'Guidelines:',
            '1. Answer the exact question the user asked directly and conversationally — never repeat a generic template.',
            '2. Use ONLY facts, numbers, aggregates, CINs, names, former names (`OldName`), states, dates, and INR capital from the PROVIDED REGISTRY CONTEXT. Never invent synthetic companies or CINs.',
            '3. When citing a specific company, include its 21-character CIN in backticks (e.g. `U63241UP2023PTC100000`) and distinguishing attributes (State, Status, Incorporation date, Paid-up Capital, and Former Name if applicable).',
            '4. You may answer analytical questions (state distributions, status counts, totals, oldest/newest, highest/lowest capital), legal/compliance questions (e.g. Strike Off under Section 248, Amalgamated, Under Liquidation, CIN structure), or search/disambiguation questions.',
            '5. If the user asks about a company outside this 600-company dataset, state clearly that it is not in this 600-company registry and suggest relevant alternatives from the context.',
            '',
            'PROVIDED REGISTRY CONTEXT:',
            contextBlock,
          ].join('\n'),
        },
      ],
    };

    const geminiRes = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction,
        contents: safeHistory,
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 900,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text().catch(() => '');
      console.error('Gemini API error:', geminiRes.status, errText.slice(0, 300));
      metric('ai_chat.requests', 1, { outcome: 'provider_error', mode: 'gemini' });
      return Response.json(
        {
          mode: 'error',
          model: GEMINI_MODEL,
          status: geminiRes.status,
          error:
            geminiRes.status === 400 || geminiRes.status === 401 || geminiRes.status === 403
              ? 'Gemini API key rejected or unauthorized.'
              : 'Gemini service temporarily unavailable.',
        },
        { status: 502 }
      );
    }

    const payload = (await geminiRes.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const replyText =
      payload.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim() ?? '';

    if (!replyText) {
      console.error('Gemini returned empty text payload');
      metric('ai_chat.requests', 1, { outcome: 'empty', mode: 'gemini' });
      return Response.json(
        { mode: 'error', model: GEMINI_MODEL, error: 'Empty response from Gemini.' },
        { status: 502 }
      );
    }

    metric('ai_chat.requests', 1, { outcome: 'success', mode: 'gemini' });
    return Response.json({
      mode: 'gemini',
      model: GEMINI_MODEL,
      reply: replyText,
    });
  } catch (err) {
    console.error('AI chat handler failure:', err);
    metric('ai_chat.requests', 1, { outcome: 'error', mode: 'handler' });
    return Response.json({ error: 'Unexpected error in AI chat handler.' }, { status: 500 });
  } finally {
    metric('ai_chat.duration_ms', performance.now() - startedAt);
  }
}
