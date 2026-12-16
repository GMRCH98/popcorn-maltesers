// Cherche films, séries et idées sur TMDB. La clé reste ici (secret TMDB_KEY), jamais dans l'appli.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const rep = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const ENVIES: [string, number[]][] = [['rire', [35]], ['emotion', [18, 10749]], ['frissons', [53, 27, 80, 9648]], ['evasion', [12, 878, 14, 16, 10759, 10765]]];
const envies = (ids: number[]) => ENVIES.filter(([, l]) => ids.some((i) => l.includes(i))).map(([n]) => n);
const GENRES: Record<string, Record<string, string>> = {
  film: { rire: '35', emotion: '18|10749', frissons: '53|27|9648', evasion: '12|878|14' },
  'série': { rire: '35', emotion: '18', frissons: '80|9648', evasion: '10759|10765' },
};
// Identifiants des plateformes chez TMDB
const ABOS: Record<string, string> = { netflix: '8', canal: '381', disney: '337', prime: '119' };
const melange = <T>(l: T[]) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// Où regarder en France (données JustWatch, via TMDB)
function lieux(wp: any) {
  const fr = wp?.results?.FR ?? {};
  const noms: string[] = [...new Set<string>([...(fr.flatrate ?? []), ...(fr.free ?? []), ...(fr.ads ?? [])].map((x: any) => String(x.provider_name).trim()))];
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

const fiche = (x: any, k: string) => ({
  tm: x.id, k, t: x.title ?? x.name, y: parseInt(x.release_date ?? x.first_air_date) || null, m: null as number | null,
  p: x.poster_path ?? null, s: x.overview ?? '', mo: envies(x.genre_ids ?? []),
});

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const auth = req.headers.get('Authorization') ?? '';
    const apikey = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY')!;
    const base = Deno.env.get('SUPABASE_URL')!;
    const h = { Authorization: auth, apikey };
    const u = await fetch(`${base}/auth/v1/user`, { headers: h });
    if (!u.ok) return rep({ erreur: 'connexion' }, 401);
    const { id: uid } = await u.json();
    const pl = await fetch(`${base}/rest/v1/places?select=qui&user_id=eq.${uid}`, { headers: h });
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
    const details = async (k: string, n: number) => {
      const film = k === 'film';
      const d = await tmdb((film ? '/movie/' : '/tv/') + n, { append_to_response: 'watch/providers' });
      const ou = lieux(d['watch/providers']);
      if (film) return { m: d.runtime || null, ou: ou.p, lieux: ou.l, sa: [] as number[] };
      const sa: number[] = [];
      for (const s of d.seasons ?? []) if (s.season_number > 0 && s.season_number <= 100) sa[s.season_number - 1] = s.episode_count || 0;
      for (let i = 0; i < sa.length; i++) sa[i] ??= 0;
      while (sa.length && !sa[sa.length - 1]) sa.pop();
      return { m: (d.episode_run_time?.[0] || d.last_episode_to_air?.runtime || null) as number | null, ou: ou.p, lieux: ou.l, sa };
    };

    const b = await req.json();
    if (b.action === 'chercher') {
      const q = String(b.q ?? '').trim().slice(0, 100);
      if (!q) return rep({ titres: [] });
      const d = await tmdb('/search/multi', { query: q, include_adult: 'false' });
      return rep({ titres: d.results.filter((x: any) => x.media_type === 'movie' || x.media_type === 'tv').slice(0, 8).map((x: any) => fiche(x, x.media_type === 'movie' ? 'film' : 'série')) });
    }
    if (b.action === 'duree') {
      const n = Number(b.tm);
      if (!Number.isInteger(n) || n < 1) return rep({ erreur: 'demande' }, 400);
      return rep(await details(b.k === 'film' ? 'film' : 'série', n));
    }
    if (b.action === 'idees') {
      const k = b.k === 'série' ? 'série' : 'film', type = k === 'film' ? 'movie' : 'tv';
      const combien = b.n === 1 ? 1 : 10;
      const abos: string[] = (Array.isArray(b.abos) ? b.abos : []).filter((x: string) => Object.hasOwn(ABOS, x));
      const envie = Object.hasOwn(GENRES[k], String(b.envie)) ? String(b.envie) : '';
      const temps = [60, 120].includes(Number(b.temps)) ? Number(b.temps) : 0;
      const graines: number[] = (Array.isArray(b.graines) ? b.graines : []).map(Number).filter((n: number) => Number.isInteger(n) && n > 0).slice(0, 3);
      const ev = await fetch(`${base}/rest/v1/rpc/a_eviter`, { method: 'POST', headers: { ...h, 'Content-Type': 'application/json' }, body: '{}' });
      if (!ev.ok) throw new Error('a_eviter ' + ev.status);
      const eviter = new Set<string>(await ev.json());

      // 1. Dans le goût des titres aimés à deux
      const proches = (await Promise.all(graines.map((g) => tmdb(`/${type}/${g}/recommendations`).then((d) => d.results ?? []).catch(() => [])))).flat()
        .filter((x: any) => (x.vote_average ?? 0) >= 6 && (!envie || envies(x.genre_ids ?? []).includes(envie)));
      // 2. Des valeurs sûres, sur vos abonnements
      const params: Record<string, string> = { include_adult: 'false', sort_by: 'popularity.desc', 'vote_average.gte': '6.6', 'vote_count.gte': k === 'film' ? '400' : '150', watch_region: 'FR' };
      if (abos.length) { params.with_watch_providers = abos.map((a) => ABOS[a]).join('|'); params.with_watch_monetization_types = 'flatrate'; }
      if (envie) params.with_genres = GENRES[k][envie];
      if (temps && k === 'film') { params['with_runtime.lte'] = String(temps - 1); params['with_runtime.gte'] = '40'; }
      const p1 = await tmdb(`/discover/${type}`, { ...params, page: '1' });
      const max = Math.min(p1.total_pages ?? 1, 12);
      const pages = melange(Array.from({ length: Math.max(0, max - 1) }, (_, i) => i + 2)).slice(0, 3);
      const suite = (await Promise.all(pages.map((p) => tmdb(`/discover/${type}`, { ...params, page: String(p) }).then((d) => d.results ?? []).catch(() => [])))).flat();

      const vus = new Set<string>();
      const garde = (x: any) => { const c = `${k}:${x.id}`; if (eviter.has(c) || vus.has(c) || !x.poster_path || !x.overview) return false; vus.add(c); return true; };
      const candidats = [...melange(proches.filter(garde)).slice(0, 10), ...melange([...(p1.results ?? []), ...suite].filter(garde))].slice(0, 26);
      const complets = await Promise.all(candidats.map((x: any) => details(k, x.id).then((d) => ({ ...fiche(x, k), ...d })).catch(() => null)));
      const bons = complets.filter((x) => x && (!abos.length || x.ou.some((o) => abos.includes(o))) && (!temps || (x.m && x.m < temps)));
      return rep({ titres: melange(bons.slice(0, combien === 1 ? 10 : combien)).slice(0, combien) });
    }
    return rep({ erreur: 'demande' }, 400);
  } catch (e) {
    console.error(String(e));
    return rep({ erreur: 'panne' }, 502);
  }
});
