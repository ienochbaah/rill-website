import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const adminEmail = Deno.env.get("RILL_ADMIN_EMAIL");
  const fromEmail = Deno.env.get("RILL_FROM_EMAIL");
  if (!supabaseUrl || !serviceKey) return reply({ error: "Server database configuration is missing" }, 503);

  let body: { action?: string; booking_id?: string; booking_reference?: string };
  try { body = await req.json(); } catch { return reply({ error: "Invalid JSON" }, 400); }
  if (body.booking_id && !/^[0-9a-f-]{36}$/i.test(body.booking_id)) return reply({ error: "A valid booking ID is required" }, 400);\n  if (!body.booking_id && !(body.action === "new_booking" && typeof body.booking_reference === "string" && /^RILL-\\d{8}-[A-F0-9]{12}$/.test(body.booking_reference))) return reply({ error: "A valid booking reference is required" }, 400);

  const admin = createClient(supabaseUrl, serviceKey);
  if (body.action === "status_update") {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return reply({ error: "Administrator sign-in required" }, 401);
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return reply({ error: "Invalid administrator session" }, 401);
    const { data: membership } = await admin.from("rill_admins").select("user_id").eq("user_id", authData.user.id).maybeSingle();
    if (!membership) return reply({ error: "Not an approved RILL administrator" }, 403);
  } else if (body.action !== "new_booking") return reply({ error: "Unsupported notification action" }, 400);

  const lookup = admin.from("booking_requests").select("*");\n  const { data: booking, error } = (body.booking_id ? lookup.eq("id", body.booking_id) : lookup.eq("booking_reference", body.booking_reference)).single();
  if (error || !booking) return reply({ error: "Booking not found" }, 404);
  if (body.action === "new_booking" && booking.status !== "new") return reply({ error: "Only new requests can trigger customer notifications" }, 409);

  const reference = booking.booking_reference || ("RILL-" + new Date(booking.created_at).toISOString().slice(0,10).replace(/-/g,"") + "-" + booking.id.replace(/-/g,"").slice(-6).toUpperCase());
  if (!resendKey || !adminEmail || !fromEmail) return reply({ error: "Booking saved. Email provider or verified sender is not configured.", reference, email_configured: false }, 503);

  const services = Array.isArray(booking.selected_services)
    ? booking.selected_services.map((s: any) => typeof s === "string" ? s : (s.label || s.name || s.id)).filter(Boolean).join(", ")
    : booking.service;
  const estimate = booking.estimate_low == null ? "To be reviewed" : "GH₵" + Number(booking.estimate_low).toFixed(2) + (booking.estimate_high == null ? " + quotation/review" : " – GH₵" + Number(booking.estimate_high).toFixed(2));
  const dashboard = "https://ienochbaah.github.io/rill-website/admin/";
  let subject = "";
  let html = "";
  if (body.action === "new_booking") {
    subject = "New RILL booking request · " + reference;
    html = `<h2>New RILL booking request</h2><p><b>Reference:</b> ${reference}</p><p><b>Customer:</b> ${esc(booking.name)}</p><p><b>Phone:</b> ${esc(booking.phone)}</p><p><b>Email:</b> ${esc(booking.email || "Not supplied")}</p><p><b>Request:</b> ${esc(booking.request_type)}</p><p><b>Services:</b> ${esc(services)}</p><p><b>Location:</b> ${esc([booking.location, booking.address].filter(Boolean).join(" · "))}</p><p><b>Preferred:</b> ${esc([booking.preferred_date, booking.preferred_time].filter(Boolean).join(" · ") || "Not specified")}</p><p><b>Estimate:</b> ${esc(estimate)}</p><p><b>Photos:</b> ${Array.isArray(booking.photo_paths) ? booking.photo_paths.length : 0}</p><p><a href="${dashboard}">Open RILL admin dashboard</a></p>`;
  } else {
    const labels: Record<string,string> = {new:"received and awaiting review",reviewing:"being reviewed by RILL",contacted:"updated by RILL; please check your phone or email",scheduled:"scheduled by RILL — please contact us if the proposed time is not correct",completed:"marked as completed",closed:"closed by RILL"};
    subject = "RILL booking update · " + reference;
    html = `<h2>Your RILL booking has been updated</h2><p>Reference: <b>${reference}</b></p><p>Your request is now: <b>${esc(labels[booking.status] || booking.status)}</b>.</p><p>This status update does not replace any direct agreement about the appointment time or final price. RILL will contact you if further confirmation is needed.</p><p>Contact RILL: +233 53 139 9010</p>`;
  }
  const recipients = body.action === "new_booking"
    ? [{email:adminEmail,subject,html}, ...(booking.email ? [{email:booking.email,subject:"We received your RILL request · "+reference,html:customerAck(reference,booking)}] : [])]
    : (booking.email ? [{email:booking.email,subject,html}] : []);
  const sent: string[] = [], failures: string[] = [];
  for (const mail of recipients) {
    const response = await fetch("https://api.resend.com/emails", {method:"POST",headers:{Authorization:"Bearer "+resendKey,"Content-Type":"application/json"},body:JSON.stringify({from:fromEmail,to:[mail.email],subject:mail.subject,html:mail.html})});
    if (response.ok) sent.push(mail.email); else failures.push(mail.email);
  }
  if (body.action === "new_booking" && !sent.includes(adminEmail)) return reply({error:"Booking saved, but RILL's alert email failed",reference,sent,failures},502);
  return reply({ok:true,reference,sent,failures});
});

function customerAck(reference: string, booking: any) {
  return `<h2>Request received — thank you, ${esc(booking.name)}.</h2><p>Your RILL reference is <b>${reference}</b>.</p><p>We have received your request and will review the details. RILL will contact you to confirm availability, scope and final price.</p><p><b>This is not an appointment confirmation.</b> Please wait for RILL to confirm the appointment with you.</p><p>RILL · Plumbing · Electrical · Cooling<br>+233 53 139 9010</p>`;
}
function esc(value: unknown) { return String(value ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!)); }
function reply(data: unknown, status = 200) { return new Response(JSON.stringify(data), {status,headers:cors}); }