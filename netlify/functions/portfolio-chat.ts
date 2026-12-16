// Netlify wrapper for /api/portfolio-chat with CORS, so Meraj's portfolio
// (merajportfolios.vercel.app) can call it cross-origin.
import handler from "../../api/portfolio-chat";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "Content-Type",
};

export async function handlerFn(event: any) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS, body: "" };
  }
  let body: unknown = {};
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    body = {};
  }
  let statusCode = 200;
  let payload: unknown = {};
  const res = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(data: unknown) {
      payload = data;
    },
    setHeader() {},
  };
  await handler(
    { method: event.httpMethod, body, query: event.queryStringParameters ?? {} },
    res as any,
  );
  return {
    statusCode,
    headers: { ...CORS, "content-type": "application/json" },
    body: JSON.stringify(payload),
  };
}
export { handlerFn as handler };
