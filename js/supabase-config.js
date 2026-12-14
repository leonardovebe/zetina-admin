const SUPABASE_URL  = 'https://pxngdrkysnizzplmrdxg.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4bmdkcmt5c25penpwbG1yZHhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk0NDEyMDIsImV4cCI6MjA5NTAxNzIwMn0.7MsAt9Vrw_ZIsWfnPnOAzkOkxCKJfmAd5jLlNETU93I';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

// ── Inicio de sesión con Supabase Auth ─────────────────────────────────────
// La función "acceso" valida usuario/contraseña (y migra contraseñas viejas)
// y devuelve el correo; luego se abre la sesión real de Supabase.
async function iniciarSesionZetina(usuario, password) {
  const r = await fetch(`${SUPABASE_URL}/functions/v1/acceso`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` },
    body: JSON.stringify({ usuario, password }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.email) throw new Error(j.error || 'Usuario o contraseña incorrectos');
  const { data, error } = await db.auth.signInWithPassword({ email: j.email, password });
  if (error) throw new Error('Usuario o contraseña incorrectos');
  return data.user;
}

// Encabezado con el token de la sesión, para llamar a /api/*
async function authHeaders(extra = {}) {
  const { data: { session } } = await db.auth.getSession();
  return session ? { ...extra, Authorization: `Bearer ${session.access_token}` } : extra;
}
