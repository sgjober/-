interface Env {
  QR_KV: KVNamespace;
  ADMIN_PASSWORD: string;
}

const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });

function authorized(request: Request, env: Env) {
  const password = env.ADMIN_PASSWORD;
  if (!password) return false;
  const authorization = request.headers.get("Authorization") || "";
  return authorization.startsWith("Bearer ") && authorization.slice(7) === password;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const source = await context.env.QR_KV.get("current");
  if (!source) return json({ error: "No uploaded QR code" }, 404);
  return json({ source });
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!authorized(context.request, context.env)) {
    return json({ error: "Unauthorized" }, 401);
  }

  let body: { image?: string };
  try {
    body = await context.request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(body.image || "")) {
    return json({ error: "Invalid image" }, 400);
  }

  if ((body.image || "").length > 2.8 * 1024 * 1024) {
    return json({ error: "Image too large" }, 400);
  }

  await context.env.QR_KV.put("current", body.image || "");
  return json({ source: body.image });
};
