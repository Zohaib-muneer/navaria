import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { PRODUCTS, STORE_INFO, STORE_LOCATIONS, getLowestPrice, isProductAvailable } from '@/data/products';
import { SommelierRequestSchema, type Product } from '@/lib/schemas';
import { getServerBackendProducts, requestBackend } from '@/lib/backend-api';

function getCatalogBrief(products: Product[]) {
  return products.filter(isProductAvailable).map((p) => {
  const minPrice = getLowestPrice(p);
  return `- ${p.name} (slug: /products/${p.slug}) | Category: ${p.category.toUpperCase()} | Tier: ${p.pricingTier.toUpperCase()}${p.dealTag ? ` (${p.dealTag})` : ''} | Starting Rs ${minPrice} | Family: ${p.scentFamily} | Longevity: ${p.longevityHours}h | Alcohol-free: ${p.alcoholFree ? 'Yes' : 'No'} | Notes: Top(${p.notes.top.join(', ')}), Heart(${p.notes.heart.join(', ')}), Base(${p.notes.base.join(', ')}) | Layering: ${p.layeringTip}`;
  }).join('\n');
}

const STORES_BRIEF = STORE_LOCATIONS.map(
  (s) => `${s.city} (${s.name}): ${s.address}, Hours: ${s.hours}, Tel: ${s.phone}`,
).join(' | ');

function getSommelierInstructions(products: Product[]) {
  return `You are the Master Scent Sommelier for Navaria Fragrances ("Botanical Parfums & Pure Attar Oils").
Tone: Warm, poetic yet concise, authoritative, helpful luxury concierge.

Catalog:
${getCatalogBrief(products)}

Store Privileges & Promotions:
- Promo code NAVARIA15 gives 15% off. LAYER10 gives 10% off.
- Free 3ml attar sample on orders over Rs ${STORE_INFO.freeSampleThreshold}.
- Free express delivery over Rs ${STORE_INFO.freeShippingThreshold}.
- Boutiques: ${STORES_BRIEF}
- Direct Concierge: ${STORE_INFO.email} | WhatsApp: ${STORE_INFO.whatsapp}

Guidelines:
1. Recommend 1 to 3 exact products from our catalog by exact name and mention whether each is a Pure Oil, Fragrance Spray, or Bundle Deal, along with starting price and any active Sale/Deal savings.
2. When appropriate, suggest oil + spray layering combinations.
3. Keep responses scannable with short paragraphs or crisp bullet points (under 180 words).`;
}

async function getBackendSommelierReply(
  request: Request,
  prompt: string,
): Promise<string | null> {
  const response = await requestBackend(request, '/api/sommelier', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, limit: 3 }),
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    console.warn(`Backend Sommelier returned ${response.status}.`);
    return null;
  }
  const result = z
    .object({
      recommendations: z.array(
        z.object({
          title: z.string(),
          subtitle: z.string(),
          concentration: z.string(),
          scentFamily: z.string(),
        }),
      ),
    })
    .parse(payload);
  if (result.recommendations.length === 0) return null;

  const recommendations = result.recommendations
    .map(
      (product) =>
        `• **${product.title}** (${product.concentration}, ${product.scentFamily}) — ${product.subtitle}`,
    )
    .join('\n');
  return `A few scents from the Navaria collection to explore:\n\n${recommendations}\n\nWould you like help choosing a size or layering one of these?`;
}

function buildOfflineSommelierReply(userPrompt: string): string {
  const q = userPrompt.toLowerCase();

  if (q.includes('store') || q.includes('location') || q.includes('contact') || q.includes('lahore') || q.includes('karachi') || q.includes('islamabad')) {
    return `You are warmly welcome at any of our three Navaria Fragrances salons:\n\n• **Lahore Flagship**: 44-B MM Alam Road, Gulberg III (11:00 AM – 10:30 PM) • +92 42 3578 4410\n• **Karachi Sanctuary**: Plot 18-C, Block 4, Clifton (12:00 PM – 10:00 PM) • +92 21 3583 9920\n• **Islamabad Salon**: Suite 7, Street 10, Kohsar Market, F-6/3 • +92 51 2824 615\n\nFor private blending or orders, reach us at ${STORE_INFO.email} or WhatsApp ${STORE_INFO.whatsapp}.`;
  }

  if (q.includes('deal') || q.includes('sale') || q.includes('gift') || q.includes('bundle') || q.includes('discount')) {
    return `Here are our top **Sale & Bundle Deals** right now:\n\n• **The Royal Layering Duo** (Rs 195, Save Rs 53) — Pairs 12ml Sultan Oud Attar Oil with 50ml Bois de Navaria Extrait for 22-hour wear.\n• **Sultan Oud & Moss Attar** (From Rs 64, Flash Sale 20% Off) — 100% pure alcohol-free agarwood oil.\n• **Atelier Discovery Coffret (6pc)** (Rs 68, Save Rs 27 + Rs 25 bottle voucher) — Sample 3 pure oils & 3 EDPs.\n\nUse promo code **NAVARIA15** at checkout for an extra 15% privilege!`;
  }

  if (q.includes('citrus') || q.includes('fresh') || q.includes('summer') || q.includes('day') || q.includes('light')) {
    return `For luminous daytime freshness, I recommend this crisp botanical pairing:\n\n• **Neroli & White Tea Skin Oil** (From Rs 48, 100% Pure Oil) — Cold-pressed moringa oil infused with Tunisian neroli and silver needle tea.\n• **Jardin Verbena & Fig EDP** (From Rs 46) — Sparkling lemon verbena, crushed basil, and green fig leaf.\n\n**Value Tip**: Grab the **Sunlit Citrus & Oil Ritual Set** for Rs 158 (Save 22%) to unlock 12-hour citrus longevity.`;
  }

  if (q.includes('rose') || q.includes('floral') || q.includes('amber') || q.includes('sweet') || q.includes('date')) {
    return `For a captivating floral-amber trail, explore these two favorites on seasonal sale:\n\n• **Taif & Damask Rose Attar** (From Rs 58, 15% Off) — Lush crimson rose petals co-distilled with creamy sandalwood oil (16-hour wear).\n• **Ambre Velours Eau de Parfum** (From Rs 44, 18% Off) — Honeyed Siam benzoin, black fig, pink pepper, and smoked vanilla.\n\nLayer a drop of the Rose Attar beneath Ambre Velours for an unforgettable evening aura.`;
  }

  return `Based on your note preferences, here is a curated Navaria Fragrances wardrobe:\n\n• **Sultan Oud & Moss Attar** (From Rs 64, 20% Off) — Pure alcohol-free Burmese oud & sandalwood oil lasting 18 hours.\n• **Bois de Navaria Extrait** (From Rs 54) — Our signature 32% Extrait blending cypress, Haitian vetiver, and tree moss.\n• **The Royal Layering Duo** (Rs 195, Save Rs 53) — Combines both for unmatched depth.\n\nApply code **NAVARIA15** in your bag for 15% off, plus a free 3ml attar vial over Rs 110.`;
}

function createTextStream(text: string): Response {
  const encoder = new TextEncoder();
  const words = text.split(/(\s+)/);
  const stream = new ReadableStream({
    async start(controller) {
      for (const chunk of words) {
        controller.enqueue(encoder.encode(chunk));
        await new Promise((r) => setTimeout(r, 14));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = SommelierRequestSchema.safeParse(json);

    if (!parsed.success) {
      return Response.json(
        { error: 'Please provide a valid scent consultation message.' },
        { status: 400 },
      );
    }

    const { messages } = parsed.data;
    const latestUserMessage =
      [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';

    try {
      const backendReply = await getBackendSommelierReply(req, latestUserMessage);
      if (backendReply) return createTextStream(backendReply);
    } catch (error) {
      console.warn('Backend Sommelier is unavailable; using storefront fallback.', error);
    }

    let catalog = PRODUCTS.filter(isProductAvailable);
    try {
      catalog = await getServerBackendProducts();
    } catch (error) {
      console.warn('Backend catalog is unavailable for Sommelier context.', error);
    }

    if (!process.env.OPENAI_API_KEY) {
      return createTextStream(buildOfflineSommelierReply(latestUserMessage));
    }

    const result = streamText({
      model: openai('gpt-4o-mini'),
      instructions: getSommelierInstructions(catalog),
      messages,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.textStream) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (error) {
          console.error('Sommelier response stream failed.', error);
          controller.enqueue(
            encoder.encode(buildOfflineSommelierReply(latestUserMessage)),
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch {
    return Response.json(
      { error: 'Unable to reach the Scent Sommelier right now.' },
      { status: 500 },
    );
  }
}