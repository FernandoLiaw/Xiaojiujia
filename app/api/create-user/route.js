import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) {
    return Response.json({ error: "Server is missing SUPABASE_SERVICE_ROLE_KEY." }, { status: 500 });
  }
  const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

  // Only a logged-in admin may create accounts
  const token = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  const { data: caller, error: authErr } = await admin.auth.getUser(token);
  if (authErr || !caller?.user) {
    return Response.json({ error: "Not logged in." }, { status: 401 });
  }

  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password || password.length < 8) {
    return Response.json({ error: "Email and a password of at least 8 characters are required." }, { status: 400 });
  }

  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ email: data.user.email });
}
