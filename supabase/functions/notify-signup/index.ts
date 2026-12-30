import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

// Emails the owner when someone signs up. Called by the notify_new_signup() database trigger.
//
// verify_jwt is off, so anyone can call this. That is safe because the caller only supplies a
// user id, and an email goes out only if that id has an unsent row in public.signup_alerts,
// which only the trigger can create. Each row is claimed once, so replays do nothing.

const UUID_REGEX = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method !== "POST") return reply(405, { error: "Method not allowed" });

  const { user_id: userId } = await req.json().catch(() => ({}));
  if (typeof userId !== "string" || !UUID_REGEX.test(userId)) {
    return reply(400, { error: "Invalid user_id" });
  }

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!url || !serviceKey || !resendKey) {
    console.error("[notify-signup] Missing configuration");
    return reply(500, { error: "Not configured" });
  }

  const db = createClient(url, serviceKey, { auth: { persistSession: false } });

  const { data: claimed, error: claimError } = await db
    .from("signup_alerts")
    .update({ sent_at: new Date().toISOString() })
    .eq("user_id", userId)
    .is("sent_at", null)
    .select("user_id");
  if (claimError) {
    console.error("[notify-signup] Claim failed:", claimError.message);
    return reply(500, { error: "Claim failed" });
  }
  if (!claimed?.length) return reply(200, { sent: false });

  try {
    const { data, error } = await db.auth.admin.getUserById(userId);
    if (error) throw error;
    const user = data.user;
    const provider = user.app_metadata?.provider ?? "email";

    const { error: sendError } = await new Resend(resendKey).emails.send({
      from: "ActSolo <onboarding@resend.dev>",
      to: ["afllewellyn@gmail.com"],
      subject: "New ActSolo signup",
      text: `${user.email ?? "Someone"} just signed up for ActSolo.\n\nSigned up with: ${provider}\nTime: ${user.created_at}`,
    });
    if (sendError) throw new Error(sendError.message);
    return reply(200, { sent: true });
  } catch (error) {
    console.error("[notify-signup] Send failed:", error instanceof Error ? error.message : String(error));
    // Release the claim so the alert can be retried.
    await db.from("signup_alerts").update({ sent_at: null }).eq("user_id", userId);
    return reply(500, { error: "Send failed" });
  }
});
