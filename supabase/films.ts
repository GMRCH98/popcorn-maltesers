// Cherche films et séries sur TMDB. La clé reste ici (secret TMDB_KEY), jamais dans l'appli.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const rep = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const ENVIES: [string, number[]][] = [['rire', [35]], ['emotion', [18, 10749]], ['frissons', [53, 27, 80, 9648]], ['evasion', [12, 878, 14, 16, 10759, 10765]]];
const envies = (ids: number[]) => ENVIES.filter(([, l]) => ids.some((i) => l.includes(i))).map(([n]) => n);

// Où regarder en France (données JustWatch, via TMDB)
function lieux(wp: any) {
  const fr = wp?.results?.FR ?? {};
  const noms: string[] = [...new Set<string>([...(fr.flatrate ?? []), ...(fr.free ?? []), ...(fr.ads ?? [])].map((x: any) => String(x.provider_name)))];
  const p = new Set<string>(), autres: string[] = [];
  for (const n of noms) {
    if (/channel/i.test(n)) autres.push(n);
    else if (/^netflix/i.test(n)) p.add('netflix');
    else if (/^canal/i.test(n)) p.add('canal');
    else if (/^disney/i.test(n)) p.add('disney');
    else if (/^amazon prime/i.test(n)) p.add('prime');
    else autres.push(n);
  }
  if (autres.length) p.add('autre');
  const louer = (fr.rent ?? []).length || (fr.buy ?? []).length;
  return { p: [...p], l: autres.length ? autres.slice(0, 3).join(', ').slice(0, 300) : !p.size && louer ? 'À louer ou à acheter' : null };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const auth = req.headers.get('Authorization') ?? '';
    const apikey = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY')!;
    const base = Deno.env.get('SUPABASE_URL')!;
    const u = await fetch(`${base}/auth/v1/user`, { headers: { Authorization: auth, apikey } });
    if (!u.ok) return rep({ erreur: 'connexion' }, 401);
    const { id: uid } = await u.json();
    const pl = await fetch(`${base}/rest/v1/places?select=qui&user_id=eq.${uid}`, { headers: { Authorization: auth, apikey } });
    if (!pl.ok || !(await pl.json()).length) return rep({ erreur: 'place' }, 403);

    const cle = (Deno.env.get('TMDB_KEY') ?? '').trim();
    if (!cle) return rep({ erreur: 'cle_absente' });
    const tmdb = async (chemin: string, params: Record<string, string> = {}) => {
      const q = new URLSearchParams({ language: 'fr-FR', ...params });
      const jeton = cle.length > 40;
      if (!jeton) q.set('api_key', cle);
      const r = await fetch(`https://api.themoviedb.org/3${chemin}?${q}`, { headers: jeton ? { Authorization: `Bearer ${cle}` } : {} });
      if (!r.ok) throw new Error('tmdb ' + r.status);
      return r.json();
    };

    const b = await req.json();
    if (b.action === 'chercher') {
      const q = String(b.q ?? '').trim().slice(0, 100);
      if (!q) return rep({ titres: [] });
      const d = await tmdb('/search/multi', { query: q, include_adult: 'false' });
      return rep({ titres: d.results.filter((x: any) => x.media_type === 'movie' || x.media_type === 'tv').slice(0, 8).map((x: any) => ({
        tm: x.id, k: x.media_type === 'movie' ? 'film' : 'série', t: x.title ?? x.name,
        y: parseInt(x.release_date ?? x.first_air_date) || null, m: null, p: x.poster_path ?? null, s: x.overview ?? '', mo: envies(x.genre_ids ?? []),
      })) });
    }
    if (b.action === 'duree') {
      const n = Number(b.tm);
      if (!Number.isInteger(n) || n < 1) return rep({ erreur: 'demande' }, 400);
      const film = b.k === 'film';
      const d = await tmdb((film ? '/movie/' : '/tv/') + n, { append_to_response: 'watch/providers' });
      const ou = lieux(d['watch/providers']);
      if (film) return rep({ m: d.runtime || null, ou: ou.p, lieux: ou.l, sa: [] });
      const sa: number[] = [];
      for (const s of d.seasons ?? []) if (s.season_number > 0 && s.season_number <= 100) sa[s.season_number - 1] = s.episode_count || 0;
      for (let i = 0; i < sa.length; i++) sa[i] ??= 0;
      while (sa.length && !sa[sa.length - 1]) sa.pop();
      return rep({ m: d.episode_run_time?.[0] || d.last_episode_to_air?.runtime || null, ou: ou.p, lieux: ou.l, sa });
    }
    return rep({ erreur: 'demande' }, 400);
  } catch (e) {
    console.error(String(e));
    return rep({ erreur: 'panne' }, 502);
  }
});
