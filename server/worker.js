// AI 도깨비 서버(나중에 앱을 여러 사람에게 줄 때 씀): Cloudflare Workers에 올리면,
// 앱은 열쇠 없이 이 주소로 질문을 보내고, 열쇠(ANTHROPIC_API_KEY)는 서버에만 둠.
// 앱 쪽: www/js/05-app.js 의 AI 모듈 PROXY='' 에 이 서버 주소를 넣으면 됨.
import Anthropic from "@anthropic-ai/sdk";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS" };

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (request.method !== "POST") return new Response("POST only", { status: 405, headers: CORS });
    let body;
    try { body = await request.json(); } catch { return new Response("bad json", { status: 400, headers: CORS }); }
    const { system, messages } = body || {};
    if (typeof system !== "string" || !Array.isArray(messages) || messages.length > 12) return new Response("bad request", { status: 400, headers: CORS });
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const msg = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 2000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        messages,
      });
      if (msg.stop_reason === "refusal") return Response.json({ text: "", refusal: true }, { headers: CORS });
      const text = msg.content.filter((c) => c.type === "text").map((c) => c.text).join("");
      return Response.json({ text }, { headers: CORS });
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) return new Response("busy", { status: 429, headers: CORS });
      if (err instanceof Anthropic.APIError) return new Response("api " + err.status, { status: 502, headers: CORS });
      return new Response("error", { status: 500, headers: CORS });
    }
  },
};
