// Netlify scheduled function (schedule is set in netlify.toml).
// Calls the hlb-referrals Supabase project once a day so the free-plan project
// is less likely to be paused for inactivity. public.keepalive() only returns the time.
// The Supabase URL and publishable key below are public by design.

const SUPABASE_URL = 'https://iifurrivuwfnwvrlmshl.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_egruRPCS8x3abkThfMSxNA_5JFsTxN8';

exports.handler = async () => {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/keepalive`, {
    method: 'POST',
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
    body: '{}'
  });

  if (!res.ok) {
    console.error('Supabase keepalive failed', res.status);
    return { statusCode: 502, body: 'keepalive failed' };
  }
  console.log('Supabase keepalive ok', await res.text());
  return { statusCode: 200, body: 'ok' };
};
