export async function onRequestGet({ env }) {
  return Response.json(
    { apiKey: env.GOOGLE_MAP_API_KEY || "" },
    {
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
}
