export async function onRequestPost({ request, env }) {
  const expectedPin = (env.LEADS_ADMIN_PIN || "").trim();
  const clientPin = (request.headers.get("X-Admin-Pin") || "").trim();

  if (!expectedPin) {
    return Response.json(
      { error: "LEADS_ADMIN_PIN no está configurado en Cloudflare Production." },
      { status: 500 },
    );
  }

  if (clientPin !== expectedPin) {
    return Response.json(
      {
        error: `PIN no coincide (enviado: ${clientPin.length} caracteres, esperado: ${expectedPin.length} caracteres)`,
      },
      { status: 401 },
    );
  }

  if (clientPin !== expectedPin) {
    return Response.json(
      { error: "PIN incorrecto. Verifica la clave ingresada." },
      { status: 401 },
    );
  }

  const apiKey = env.GOOGLE_MAP_APY_KEY || env.GOOGLE_MAP_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "GOOGLE_MAP_APY_KEY no configurada en Cloudflare." },
      { status: 500 },
    );
  }

  try {
    const { keyword, bounds } = await request.json();
    if (!keyword || !bounds) {
      return Response.json({ error: "Faltan parámetros de búsqueda." }, { status: 400 });
    }

    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": [
          "places.id",
          "places.displayName",
          "places.formattedAddress",
          "places.nationalPhoneNumber",
          "places.internationalPhoneNumber",
          "places.websiteUri",
          "places.googleMapsUri",
          "places.photos",
          "places.location",
          "places.primaryTypeDisplayName",
          "places.types",
        ].join(","),
      },
      body: JSON.stringify({
        textQuery: keyword.trim(),
        languageCode: "es",
        locationRestriction: {
          rectangle: {
            low: { latitude: bounds.south, longitude: bounds.west },
            high: { latitude: bounds.north, longitude: bounds.east },
          },
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "Error al consultar Google Places API" },
        { status: response.status },
      );
    }

    const places = data.places || [];

    const resultados = await Promise.all(
      places.map(async (p) => {
        let fotoUrl = "";
        const fotos = p.photos || [];

        if (fotos.length > 0 && fotos[0].name) {
          try {
            const mediaRes = await fetch(
              `https://places.googleapis.com/v1/${fotos[0].name}/media?maxWidthPx=400&skipHttpRedirect=true&key=${apiKey}`,
            );
            if (mediaRes.ok) {
              const mediaData = await mediaRes.json();
              fotoUrl = mediaData.photoUri || "";
            }
          } catch {
            fotoUrl = "";
          }
        }

        return {
          id: p.id || "",
          nombre: p.displayName?.text || "Sin nombre",
          direccion: p.formattedAddress || "Sin dirección",
          telefono: p.internationalPhoneNumber || p.nationalPhoneNumber || "",
          web: p.websiteUri || "",
          maps_url: p.googleMapsUri || "",
          foto: fotoUrl,
          correo: "",
          categoria:
            p.primaryTypeDisplayName?.text ||
            (p.types && p.types.length > 0 ? p.types[0] : "General"),
          lat: p.location?.latitude ?? null,
          lng: p.location?.longitude ?? null,
        };
      }),
    );

    return Response.json({ resultados, total: resultados.length });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
