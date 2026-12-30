const bodyLimit = 32_000;
const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };

const json = (data, status) => new Response(JSON.stringify(data), { status, headers });
const error = (code, message, status) => json({ error: { code, message } }, status);

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    }
    if (process.env.AI_PROXY_ENABLED !== "1") {
      return error("DEMO_ONLY", "此项目默认使用本地模拟对话。", 503);
    }
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return error("BAD_CONTENT_TYPE", "请发送 JSON 请求。", 415);
    }
    if (Number(request.headers.get("content-length") || 0) > bodyLimit) {
      return error("REQUEST_TOO_LARGE", "请求过大。", 413);
    }

    let payload;
    try {
      const raw = await request.text();
      if (Buffer.byteLength(raw, "utf8") > bodyLimit) {
        return error("REQUEST_TOO_LARGE", "请求过大。", 413);
      }
      payload = JSON.parse(raw);
    } catch {
      return error("BAD_JSON", "JSON 格式无效。", 400);
    }
    if (typeof payload?.message !== "string" || !payload.message.trim() || payload.message.length > 160
      || !Array.isArray(payload.history) || payload.history.length > 12 || !payload.context) {
      return error("BAD_REQUEST", "消息或会话上下文格式无效。", 400);
    }

    let upstreamUrl;
    try {
      upstreamUrl = new URL(process.env.AI_UPSTREAM_URL);
      if (upstreamUrl.protocol !== "https:") throw new Error("HTTPS required");
    } catch {
      return error("PROXY_UNCONFIGURED", "请配置服务端适配器地址。", 503);
    }
    const token = process.env.AI_UPSTREAM_TOKEN;
    if (!token) {
      return error("PROXY_UNCONFIGURED", "请配置服务端适配器令牌。", 503);
    }

    try {
      const upstream = await fetch(upstreamUrl, {
        method: "POST",
        redirect: "error",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12_000)
      });
      if (!upstream.ok) throw new Error("Upstream error");
      const result = await upstream.json();
      if (typeof result?.message !== "string" || !Array.isArray(result.products) || !Array.isArray(result.actions)) {
        return error("BAD_UPSTREAM_RESPONSE", "适配器响应格式无效。", 502);
      }
      return json(result, 200);
    } catch {
      return error("UPSTREAM_UNAVAILABLE", "助手暂时无法回复，请重试。", 502);
    }
  }
};
