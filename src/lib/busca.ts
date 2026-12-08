export interface ResultadoBusca { url: string; titulo: string; excerpt: string; tipo?: string }
export const ORDEM_TIPOS = ['Alerta', 'Boletim', 'Artigo', 'Publicação', 'Recomendação', 'Entrevista', 'Evento', 'Podcast', 'Página'];

/** Agrupa os resultados por tipo de conteúdo, na ordem de ORDEM_TIPOS; tipos desconhecidos vão para "Outros". */
export function agruparResultados(itens: ResultadoBusca[]): { tipo: string; itens: ResultadoBusca[] }[] {
  const mapa = new Map<string, ResultadoBusca[]>();
  for (const i of itens) { const t = i.tipo && i.tipo.trim() ? i.tipo : 'Outros'; mapa.set(t, [...(mapa.get(t) ?? []), i]); }
  const pos = (t: string) => { const n = ORDEM_TIPOS.indexOf(t); return n < 0 ? 999 : n; };
  return [...mapa.entries()].sort((a, b) => pos(a[0]) - pos(b[0]) || a[0].localeCompare(b[0], 'pt-BR')).map(([tipo, lista]) => ({ tipo, itens: lista }));
}
