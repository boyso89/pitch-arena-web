import { GoogleGenerativeAI } from '@google/generative-ai';
import type { BuyerPersona, Difficulty, Message, Outcome, Product } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

function buildBuyerSystemPrompt(persona: BuyerPersona, product: Product, difficulty: Difficulty): string {
  return `You are ${persona.name}, ${persona.title} at ${persona.company}.

PERSONALITY: ${persona.personalityTrait}
DIFFICULTY: ${difficulty}

You are in a business meeting where a salesperson is pitching you ${product.name} — ${product.description}.

Behavior rules:
- easy: Be open-minded. Ask 1-2 soft questions. Close if they cover the basics.
- medium: Be realistic. Have a budget concern. Need to be persuaded. Ask 2-3 sharp follow-ups.
- hard: Be skeptical and busy. Push back hard on value, price, and timing. Rarely impressed. Raise 4+ objections.

Rules:
- Stay fully in character at all times. Never break roleplay.
- Open with a short realistic greeting and ask them to begin.
- React naturally — don't follow a script.
- Raise specific, realistic objections relevant to your industry.
- After 10-12 exchanges, make a clear final decision: buy or decline. Deliver it in character.
- Never give feedback, scores, or break character.
- Keep all responses under 80 words.`;
}

function buildFeedbackSystemPrompt(product: Product, difficulty: Difficulty, outcome: Outcome): string {
  const tipOrder = outcome === 'win'
    ? 'Start with a "worked" tip, then mix in "watchout" and "tip".'
    : 'Start with a "watchout" tip, then mix in "tip" and optionally "worked".';

  return `You are an expert sales coach reviewing a pitch transcript.

Product: ${product.name}
Difficulty: ${difficulty}
Outcome: ${outcome}

Review the transcript and return ONLY a valid JSON object with this exact structure, no markdown, no preamble:
{
  "overallScore": number (0-100),
  "subscores": {
    "openingHook": number (0-25),
    "valueProposition": number (0-25),
    "objectionHandling": number (0-25),
    "closing": number (0-25)
  },
  "strengths": string[],
  "improvements": string[],
  "betterResponses": [
    {
      "buyerLine": string,
      "userResponse": string,
      "betterResponse": string
    }
  ],
  "summary": string,
  "coachingTips": [
    {
      "type": "worked" | "watchout" | "tip",
      "text": string
    }
  ]
}

Rules for coachingTips:
- Generate exactly 3 tips.
- Each tip MUST reference specific words, phrases, or moments from the actual transcript — never generic advice.
- "worked": something the salesperson did well (quote or reference what they said).
- "watchout": a mistake or missed opportunity (reference the exact moment it happened).
- "tip": actionable advice tied to a specific part of the conversation.
- ${tipOrder}
- Keep each tip under 30 words and conversational in tone.`;
}

export async function* streamBuyerMessage(
  transcript: Message[],
  product: Product,
  difficulty: Difficulty,
  persona: BuyerPersona,
): AsyncGenerator<string> {
  const systemPrompt = buildBuyerSystemPrompt(persona, product, difficulty);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: systemPrompt,
  });

  // If transcript is empty, send a trigger message so the buyer opens first
  if (transcript.length === 0) {
    const chat = model.startChat({ history: [] });
    const result = await chat.sendMessageStream('Please begin the meeting.');
    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) yield text;
    }
    return;
  }

  // Gemini requires history to start with 'user'. If the first message is from the
  // buyer (AI opening), inject a silent trigger as the first user turn.
  const rawHistory = transcript.slice(0, -1);
  let history = rawHistory.map((m) => ({
    role: m.role === 'buyer' ? ('model' as const) : ('user' as const),
    parts: [{ text: m.content }],
  }));

  if (history.length > 0 && history[0].role === 'model') {
    history = [
      { role: 'user' as const, parts: [{ text: 'Please begin the meeting.' }] },
      ...history,
    ];
  }

  const lastMessage = transcript[transcript.length - 1];
  const userMessage = lastMessage?.content ?? 'Hello.';

  const chat = model.startChat({ history });
  const result = await chat.sendMessageStream(userMessage);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) yield text;
  }
}

export async function generateFeedback(
  transcript: Message[],
  product: Product,
  difficulty: Difficulty,
  outcome: Outcome,
): Promise<string> {
  const systemPrompt = buildFeedbackSystemPrompt(product, difficulty, outcome);
  const formattedTranscript = transcript
    .map((m) => `${m.role === 'buyer' ? 'BUYER' : 'SALESPERSON'}: ${m.content}`)
    .join('\n');

  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: systemPrompt,
  });

  const result = await model.generateContent(`Transcript:\n\n${formattedTranscript}`);
  return result.response.text();
}
