// (cópia de normalizar() de filtro-alertas.ts: este arquivo é autocontido para poder ser testado direto no Node)
const normalizar = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Aceita "10.1000/xyz", "doi:10.1000/xyz" ou a URL completa e devolve só o código. */
export function normalizarDoi(valor?: string | null): string | undefined {
  if (!valor) return undefined;
  const limpo = valor.trim().replace(/^doi:\s*/i, '').replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, '').trim();
  return limpo || undefined;
}
export const urlDoi = (doi?: string | null): string | undefined => {
  const d = normalizarDoi(doi);
  return d ? `https://doi.org/${encodeURI(d)}` : undefined;
};

export function textoBusca(p: { titulo: string; autores: string[]; periodico?: string; ano?: number; doi?: string }): string {
  return normalizar([p.titulo, ...p.autores, p.periodico ?? '', p.ano ?? '', normalizarDoi(p.doi) ?? ''].join(' '));
}

/** Todas as palavras da consulta precisam aparecer (ex.: "silva 2021"). Consulta vazia mostra tudo. */
export function corresponde(textoNormalizado: string, consulta: string): boolean {
  const palavras = normalizar(consulta).split(/\s+/).filter(Boolean);
  return palavras.every((p) => textoNormalizado.includes(p));
}

export function agruparPorAnoDesc<T extends { ano?: number | null }>(itens: T[]): { ano: number | null; itens: T[] }[] {
  const mapa = new Map<number | null, T[]>();
  for (const i of itens) mapa.set(i.ano ?? null, [...(mapa.get(i.ano ?? null) ?? []), i]);
  return [...mapa.entries()].sort((a, b) => (b[0] ?? -1) - (a[0] ?? -1)).map(([ano, lista]) => ({ ano, itens: lista }));
}
