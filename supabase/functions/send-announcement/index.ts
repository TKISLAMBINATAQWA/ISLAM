// Supabase Edge Function: send-announcement
// Sends a Web Push notification to all subscribed school devices.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ADMIN_UUID = "a2530714-d232-47b5-9f1e-276018f12953";

function isAllowedPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    const host = url.hostname.toLowerCase();
    return url.protocol === "https:" && (
      host === "fcm.googleapis.com" ||
      host === "updates.push.services.mozilla.com" ||
      host === "web.push.apple.com" ||
      host.endsWith(".push.apple.com") ||
      host.endsWith(".notify.windows.com")
    );
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const vapidPublic = Deno.env.get("VAPID_PUBLIC_KEY")!;
    const vapidPrivate = Deno.env.get("VAPID_PRIVATE_KEY")!;
    const vapidSubject = Deno.env.get("VAPID_SUBJECT")!;
    if (!supabaseUrl || !anonKey || !serviceRoleKey || !vapidPublic || !vapidPrivate || !vapidSubject) {
      throw new Error("Konfigurasi push di Supabase belum lengkap.");
    }

    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const authClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: { user }, error: authError } = await authClient.auth.getUser();
    if (authError || !user || user.id !== ADMIN_UUID) {
      return new Response(JSON.stringify({ error: "Akses hanya untuk admin sekolah." }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const input = await req.json();
    const title = String(input.title || "Pengumuman TK Islam Bina Taqwa").slice(0, 120);
    const body = String(input.body || "Ada informasi terbaru dari sekolah.").slice(0, 500);
    const requestedUrl = String(input.url || "/#announcementBell");
    const safeUrl = requestedUrl.startsWith("/") && !requestedUrl.startsWith("//") ? requestedUrl : "/";
    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const service = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: subscriptions, error: readError } = await service
      .from("school_push_subscriptions").select("endpoint,p256dh,auth");
    if (readError) throw readError;

    let sent = 0;
    let failed = 0;
    await Promise.all((subscriptions || []).map(async (row: { endpoint: string; p256dh: string; auth: string }) => {
      try {
        if (!isAllowedPushEndpoint(row.endpoint)) {
          failed++;
          console.warn("Rejected untrusted push endpoint host.");
          return;
        }
        await webpush.sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          JSON.stringify({ title, body, url: safeUrl }),
          { TTL: 3600, urgency: "high" }
        );
        sent++;
      } catch (error) {
        failed++;
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await service.from("school_push_subscriptions").delete().eq("endpoint", row.endpoint);
        }
        console.error("Push delivery failed:", statusCode || "unknown");
      }
    }));

    return new Response(JSON.stringify({ sent, failed, total: (subscriptions || []).length }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("send-announcement error:", error);
    return new Response(JSON.stringify({ error: (error as Error).message || "Push send failed" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
