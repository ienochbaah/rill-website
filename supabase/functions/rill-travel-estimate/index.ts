// Supabase Edge Function: private route-based RILL travel estimate.
// Required secrets: RILL_ORIGIN_LAT and RILL_ORIGIN_LNG (Kasoa Overhead pin).
// Optional secrets: RILL_ROUTE_BASE_URL, RILL_ALLOWED_ORIGIN.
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

  const rawLat = Deno.env.get("RILL_ORIGIN_LAT");
  const rawLng = Deno.env.get("RILL_ORIGIN_LNG");
  if (!rawLat?.trim() || !rawLng?.trim()) {
    return json({ ok: false, error: "Travel estimate is not configured" }, 503, corsHeaders);
  }
  const originLat = Number(rawLat);
  const originLng = Number(rawLng);
  if (!validCoordinate(originLat, originLng) || originLat < 4 || originLat > 12 || originLng < -4 || originLng > 2) {
    return json({ ok: false, error: "Private route origin is incorrectly configured" }, 503, corsHeaders);
  }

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
    // Provisional one-way fee: first 5 km free, then GH₵1/km rounded up, capped at GH₵30.
    const fee = Math.min(30, Math.max(0, Math.ceil(distanceKm - 5)));
    return json({ ok: true, distance_km: distanceKm, travel_fee: fee, currency: "GHS", indicative: true }, 200, corsHeaders);
  } catch {
    return json({ ok: false, error: "Could not calculate a driving route" }, 502, corsHeaders);
  }
});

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
