export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const photoRef = url.searchParams.get("ref") || "";
  const apiKey = env.GOOGLE_MAP_APY_KEY || env.GOOGLE_MAP_API_KEY;

  if (!photoRef || !photoRef.startsWith("places/") || !apiKey) {
    return new Response("Solicitud inválida", { status: 400 });
  }

  const mediaUrl = `https://places.googleapis.com/v1/${photoRef}/media?maxWidthPx=400&key=${apiKey}`;
  const googleRes = await fetch(mediaUrl);

  if (!googleRes.ok) {
    return new Response("Imagen no disponible", { status: 404 });
  }

  return new Response(googleRes.body, {
    headers: {
      "Content-Type": googleRes.headers.get("Content-Type") || "image/jpeg",
      "Cache-Control": "public, max-age=86400"
    }
  });
}