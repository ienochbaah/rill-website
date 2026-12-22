// Supabase Edge Function: private route-based RILL travel estimate.
// Configure either RILL_ORIGIN_LAT + RILL_ORIGIN_LNG, or RILL_ORIGIN_MAPS_URL
// (the private Kasoa Overhead Google Maps pin link). Optional: RILL_ROUTE_BASE_URL,
// RILL_ALLOWED_ORIGIN.
// Never expose the origin coordinates to the customer-facing website.
Deno.serve(async (req: Request) => {
  const allowedOrigin = Deno.env.get("RILL_ALLOWED_ORIGIN")?.trim();
  const requestOrigin = req.headers.get("Origin") || "";
  const originAllowed = !allowedOrigin || requestOrigin === allowedOrigin;
  const corsHeaders: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (originAllowed && requestOrigin) corsHeaders["Access-Control-Allow-Origin"] = requestOrigin;
  else if (!allowedOrigin) corsHeaders["Access-Control-Allow-Origin"] = "*";

  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!originAllowed) return json({ ok: false, error: "Origin not allowed" }, 403, corsHeaders);
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405, corsHeaders);

  let origin: { lat: number; lng: number };
  try {
    origin = await getPrivateOrigin();
  } catch {
    return json({ ok: false, error: "Private route origin is not configured or could not be resolved" }, 503, corsHeaders);
  }
  const originLat = origin.lat;
  const originLng = origin.lng;

  let body: { latitude?: number; longitude?: number };
  try { body = await req.json(); } catch {
    return json({ ok: false, error: "Invalid request" }, 400, corsHeaders);
  }
  const lat = Number(body.latitude);
  const lng = Number(body.longitude);
  if (!validCoordinate(lat, lng) || lat < 4 || lat > 12 || lng < -4 || lng > 2) {
    return json({ ok: false, error: "A valid Ghana map location is required" }, 400, corsHeaders);
  }

  try {
    const base = (Deno.env.get("RILL_ROUTE_BASE_URL") || "https://router.project-osrm.org").replace(/\/$/, "");
    const url = base + "/route/v1/driving/" + originLng + "," + originLat + ";" + lng + "," + lat + "?overview=false&alternatives=false&steps=false";
    const routeResponse = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!routeResponse.ok) throw new Error("Routing provider unavailable");
    const route = await routeResponse.json();
    const metres = Number(route?.routes?.[0]?.distance);
    if (route.code !== "Ok" || !Number.isFinite(metres) || metres < 0 || metres > 300000) {
      throw new Error("No usable driving route found");
    }

    const distanceKm = Math.round((metres / 1000) * 10) / 10;
    // Current operations use public transport, so RILL manually confirms those fares.
    // Enable the future service-van schedule only by setting RILL_TRAVEL_MODE=service_van.
    const travelMode = (Deno.env.get("RILL_TRAVEL_MODE") || "public_transport").trim().toLowerCase();
    const requiresConfirmation = travelMode !== "service_van" || distanceKm > 50;
    const fee = requiresConfirmation ? null : Math.min(150, Math.max(0, Math.ceil((distanceKm - 5) * (150 / 45))));
    return json({ ok: true, distance_km: distanceKm, travel_fee: fee, travel_mode: travelMode, requires_confirmation: requiresConfirmation, currency: "GHS", indicative: true }, 200, corsHeaders);
  } catch {
    return json({ ok: false, error: "Could not calculate a driving route" }, 502, corsHeaders);
  }
});

async function getPrivateOrigin(): Promise<{ lat: number; lng: number }> {
  const rawLat = Deno.env.get("RILL_ORIGIN_LAT")?.trim();
  const rawLng = Deno.env.get("RILL_ORIGIN_LNG")?.trim();
  if (rawLat && rawLng) {
    const lat = Number(rawLat);
    const lng = Number(rawLng);
    if (isGhanaCoordinate(lat, lng)) return { lat, lng };
    throw new Error("Invalid private origin coordinates");
  }
  const mapsUrl = Deno.env.get("RILL_ORIGIN_MAPS_URL")?.trim();
  if (!mapsUrl) throw new Error("No private origin configured");
  const parsed = new URL(mapsUrl);
  if (parsed.protocol !== "https:" || !["maps.app.goo.gl", "goo.gl", "www.google.com", "google.com", "maps.google.com"].includes(parsed.hostname)) {
    throw new Error("Origin link must be a Google Maps HTTPS link");
  }
  const response = await fetch(mapsUrl, { redirect: "follow", signal: AbortSignal.timeout(10000) });
  const finalUrl = response.url || mapsUrl;
  const candidates = [finalUrl, decodeURIComponent(finalUrl)];
  const patterns = [
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|destination)=(-?\d+(?:\.\d+)?)[,%20]+(-?\d+(?:\.\d+)?)/,
  ];
  for (const candidate of candidates) {
    for (const pattern of patterns) {
      const match = candidate.match(pattern);
      if (match) {
        const lat = Number(match[1]);
        const lng = Number(match[2]);
        if (isGhanaCoordinate(lat, lng)) return { lat, lng };
      }
    }
  }
  throw new Error("Google Maps link did not expose coordinates");
}

function isGhanaCoordinate(lat: number, lng: number): boolean {
  return validCoordinate(lat, lng) && lat >= 4 && lat <= 12 && lng >= -4 && lng <= 2;
}
function validCoordinate(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) &&
    Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

function json(data: unknown, status = 200, corsHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
