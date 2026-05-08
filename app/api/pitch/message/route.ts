import { streamBuyerMessage } from '@/lib/claude';
import type { BuyerPersona, Difficulty, Message, Product } from '@/types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const { transcript, product, difficulty, buyerPersona } = (await request.json()) as {
    transcript: Message[];
    product: Product;
    difficulty: Difficulty;
    buyerPersona: BuyerPersona;
  };

  if (!transcript || !product || !difficulty || !buyerPersona) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamBuyerMessage(transcript, product, difficulty, buyerPersona)) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`));
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
      } catch (err) {
        console.error('Stream error:', err);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
