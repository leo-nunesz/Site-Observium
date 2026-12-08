/**
 * Vídeo/áudio incorporado: só provedores conhecidos, só https, e o endereço final é
 * RECONSTRUÍDO a partir do identificador validado (nunca repetimos o texto digitado).
 * Isso impede que alguém cole um endereço qualquer e o site o carregue num iframe.
 */
export interface EmbedSeguro { src: string; provedor: 'YouTube' | 'Spotify' | 'Vimeo'; titulo: string }

const ID_YT = /^[\w-]{11}$/;
const ID_SP = /^[A-Za-z0-9]{10,30}$/;
const ID_VI = /^\d{5,12}$/;

export function embedSeguro(entrada?: string | null): EmbedSeguro | null {
  if (!entrada) return null;
  let u: URL;
  try { u = new URL(entrada.trim()); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^www\./, '').replace(/^m\./, '');
  const partes = u.pathname.split('/').filter(Boolean);

  let yt: string | undefined;
  if (host === 'youtube.com') yt = partes[0] === 'watch' ? u.searchParams.get('v') ?? undefined : partes[0] === 'embed' ? partes[1] : undefined;
  if (host === 'youtu.be') yt = partes[0];
  if (host === 'youtube-nocookie.com' && partes[0] === 'embed') yt = partes[1];
  if (yt && ID_YT.test(yt)) return { src: `https://www.youtube-nocookie.com/embed/${yt}`, provedor: 'YouTube', titulo: 'Vídeo do YouTube' };

  if (host === 'open.spotify.com') {
    const p = partes[0] === 'embed' ? partes.slice(1) : partes;
    if (['episode', 'show', 'track'].includes(p[0]) && ID_SP.test(p[1] ?? '')) return { src: `https://open.spotify.com/embed/${p[0]}/${p[1]}`, provedor: 'Spotify', titulo: 'Áudio do Spotify' };
  }
  if (host === 'vimeo.com' && ID_VI.test(partes[0] ?? '')) return { src: `https://player.vimeo.com/video/${partes[0]}`, provedor: 'Vimeo', titulo: 'Vídeo do Vimeo' };
  if (host === 'player.vimeo.com' && partes[0] === 'video' && ID_VI.test(partes[1] ?? '')) return { src: `https://player.vimeo.com/video/${partes[1]}`, provedor: 'Vimeo', titulo: 'Vídeo do Vimeo' };
  return null;
}
