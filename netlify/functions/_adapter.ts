// Wraps the existing Vercel-style handler (api/*.ts) for Netlify Functions.
export function adapt(handler: (req: any, res: any) => Promise<void>) {
  return async (event: any) => {
    let body: unknown = {};
    try { body = event.body ? JSON.parse(event.body) : {}; } catch { body = {}; }
    let statusCode = 200; let payload: unknown = {};
    const res = {
      status(code: number) { statusCode = code; return res; },
      json(data: unknown) { payload = data; },
    };
    await handler({ method: event.httpMethod, body, query: event.queryStringParameters ?? {} }, res);
    return { statusCode, headers: { "content-type": "application/json" }, body: JSON.stringify(payload) };
  };
}
