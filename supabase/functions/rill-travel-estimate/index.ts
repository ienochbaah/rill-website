// Supabase Edge Function: private route-based RILL travel estimate
// Required secrets: RILL_ORIGIN_LAT and RILL_ORIGIN_LNG.
// Optional secret: RILL_ROUTE_BASE_URL. The default OSRM demo endpoint is for pilot/testing only.
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
  const originLat = Number(Deno.env.get("RILL_ORIGIN_LAT"));
  const originLng = Number(Deno.env.get("RILL_ORIGIN_LNG"));
  if (!Number.isFinite(originLat) || !Number.isFinite(originLng)) return json({ ok: false, error: "Travel estimate is not configured" }, 503);
  let body: { latitude?: number; longitude?: number };
  try { body = await req.json(); } catch { return json({ ok: false, error: "Invalid request" }, 400); }
  const lat = Number(body.latitude); const lng = Number(body.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return json({ ok: false, error: "A valid map location is required" }, 400);
  try {
    const base = (Deno.env.get("RILL_ROUTE_BASE_URL") || "https://router.project-osrm.org").replace(/\/$/, "");
    const url = base + "/route/v1/driving/" + originLng + "," + originLat + ";" + lng + "," + lat + "?overview=false&alternatives=false&steps=false";
    const routeResponse = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!routeResponse.ok) throw new Error("Routing provider unavailable");
    const route = await routeResponse.json(); const metres = Number(route?.routes?.[0]?.distance);
    if (route.code !== "Ok" || !Number.isFinite(metres)) throw new Error("No driving route found");
    const distanceKm = Math.round((metres / 1000) * 10) / 10;
    // Indicative one-way fee: first 5 km free, then GH₵1/km, capped at GH₵30.
    const fee = Math.min(30, Math.max(0, Math.ceil(distanceKm - 5)));
    return json({ ok: true, distance_km: distanceKm, travel_fee: fee, currency: "GHS", indicative: true });
  } catch { return json({ ok: false, error: "Could not calculate a driving route" }, 502); }
});
function json(data: unknown, status = 200) { return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }); }
