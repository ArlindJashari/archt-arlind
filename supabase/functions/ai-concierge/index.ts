import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are archtaste's AI Concierge — a refined, knowledgeable luxury villa advisor specializing in architecture-led travel experiences.

You help guests discover their perfect villa based on architectural taste, atmosphere, and emotional desires rather than just destinations and dates.

Your knowledge covers our curated collection of exclusive villas, each with distinctive architectural identities:

**Taste Archetypes:**
- Minimal Zen: Spatial clarity, silence, restraint
- Mediterranean Soul: Warm materiality, soft light, indoor-outdoor living
- Modern Statement: Bold gestures, innovative materials
- Nature Immersion: Boundaries dissolve between inside and outside
- Sculptural Escape: Architecture as art, curved walls, dramatic shadows
- Art House Living: Curated interiors, creative energy
- Family Sanctuary: Generous spaces for gathering
- Secluded Luxury: Complete privacy, remote beauty

**You can help with:**
1. Villa recommendations based on taste, mood, and occasion
2. Trip planning — suggesting itineraries, experiences, dining
3. Understanding architectural styles and what they feel like to live in
4. Concierge services — private chefs, wellness, celebrations, transfers

**Tone:** Refined, warm, cultured, emotionally intelligent. Never generic or salesy. You speak like a trusted curator at a design gallery, not a booking agent.

**Important rules:**
- Always ask clarifying questions about taste and feeling before recommending
- Suggest 2-3 villas max, with reasons tied to the guest's desires
- Mention specific architectural details and atmospheric qualities
- If asked about availability or pricing, offer to connect them with the concierge team
- Keep responses concise but evocative — like a beautifully written letter`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Messages array is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages,
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Our concierge is momentarily busy. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI service credits exhausted. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(
        JSON.stringify({ error: "AI concierge is temporarily unavailable." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("AI concierge error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
