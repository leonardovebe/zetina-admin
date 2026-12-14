export const config = {
  api: { bodyParser: { sizeLimit: '1mb' } },
};

// Solo admins con sesión de Supabase pueden usar este endpoint.
async function verificarAdmin(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) return null;
  const url = process.env.SUPABASE_URL || 'https://pxngdrkysnizzplmrdxg.supabase.co';
  const key = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4bmdkcmt5c25penpwbG1yZHhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk0NDEyMDIsImV4cCI6MjA5NTAxNzIwMn0.7MsAt9Vrw_ZIsWfnPnOAzkOkxCKJfmAd5jLlNETU93I';
  try {
    const u = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
    if (!u.ok) return null;
    const user = await u.json();
    const a = await fetch(`${url}/rest/v1/admins?select=id&user_id=eq.${encodeURIComponent(user.id)}`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
    const filas = a.ok ? await a.json() : [];
    return filas.length ? token : null;
  } catch { return null; }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const tokenAdmin = await verificarAdmin(req);
  if (!tokenAdmin) return res.status(401).json({ error: 'No autorizado. Inicia sesión como admin.' });


  const apiKey = process.env.ONESIGNAL_REST_API_KEY;
  if (!apiKey) {
    console.error('[notify-new-prenda] ONESIGNAL_REST_API_KEY no configurada');
    return res.status(500).json({ error: 'ONESIGNAL_REST_API_KEY no configurada en Vercel' });
  }

  const payload = {
    app_id: 'a2f3738d-e19b-4555-8eaa-02986bd16437',
    included_segments: ['All'],
    headings:  { es: '¡Nueva prenda en ZETINA! ✨', en: '¡Nueva prenda en ZETINA! ✨' },
    contents:  { es: '🌟 Nueva prenda en el catálogo — ¡entra a verla antes que nadie!', en: '🌟 Nueva prenda en el catálogo — ¡entra a verla antes que nadie!' },
  };

  const response = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error('[notify-new-prenda] OneSignal error:', data);
    return res.status(response.status).json(data);
  }
  return res.status(200).json({ success: true, id: data.id });
}
