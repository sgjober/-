interface Env {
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

export const onRequestGet: PagesFunction<Env> = (context) => {
  const password = context.env.ADMIN_PASSWORD;
  const authorization = context.request.headers.get("Authorization") || "";
  const authenticated = Boolean(password) &&
    authorization.startsWith("Bearer ") &&
    authorization.slice(7) === password;

  return json({ authenticated }, authenticated ? 200 : 401);
};
