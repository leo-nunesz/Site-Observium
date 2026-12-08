/**
 * Lógica pura de filtro, ordenação e paginação da lista de alertas.
 * Roda no navegador (src/pages/conteudo/alertas/index.astro) e é testada com node:test.
 */
export interface LinhaAlerta {
  ano: number;
  pais: string;
  autoridade: string;
  /** nomes de medicamentos, já normalizados (sem acento, minúsculos) */
  med: string[];
  /** título normalizado */
  titulo: string;
  ts: number;
}
export interface Filtros { ano?: string; pais?: string; autoridade?: string; medicamento?: string }
export type Ordem = 'recentes' | 'medicamento';

export const normalizar = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function filtrar<T extends LinhaAlerta>(linhas: T[], f: Filtros): T[] {
  const busca = f.medicamento ? normalizar(f.medicamento) : '';
  return linhas.filter((l) => {
    if (f.ano && l.ano !== Number(f.ano)) return false;
    if (f.pais && l.pais !== f.pais) return false;
    if (f.autoridade && l.autoridade !== f.autoridade) return false;
    if (busca && !l.med.some((m) => m.includes(busca)) && !l.titulo.includes(busca)) return false;
    return true;
  });
}

export function ordenar<T extends LinhaAlerta>(linhas: T[], ordem: Ordem): T[] {
  const copia = [...linhas];
  if (ordem === 'medicamento') {
    return copia.sort((a, b) => (a.med[0] ?? a.titulo).localeCompare(b.med[0] ?? b.titulo, 'pt-BR') || b.ts - a.ts);
  }
  return copia.sort((a, b) => b.ts - a.ts || a.titulo.localeCompare(b.titulo, 'pt-BR'));
}

export function paginar<T>(itens: T[], pagina: number, porPagina = 20) {
  const totalPaginas = Math.max(1, Math.ceil(itens.length / porPagina));
  const atual = Math.min(Math.max(1, Math.floor(pagina) || 1), totalPaginas);
  return { itens: itens.slice((atual - 1) * porPagina, atual * porPagina), pagina: atual, totalPaginas };
}

export function lerParametros(q: URLSearchParams, anoPadrao = ''): Filtros & { ordem: Ordem; pagina: number } {
  return {
    ano: q.has('ano') ? q.get('ano') ?? '' : anoPadrao,
    pais: q.get('pais') ?? '',
    autoridade: q.get('aut') ?? '',
    medicamento: q.get('med') ?? '',
    ordem: q.get('ordem') === 'medicamento' ? 'medicamento' : 'recentes',
    pagina: Number(q.get('p')) || 1,
  };
}

export function paraParametros(f: Filtros & { ordem: Ordem; pagina: number }, anoPadrao = ''): string {
  const q = new URLSearchParams();
  if ((f.ano ?? '') !== anoPadrao) q.set('ano', f.ano ?? '');
  if (f.pais) q.set('pais', f.pais);
  if (f.autoridade) q.set('aut', f.autoridade);
  if (f.medicamento) q.set('med', f.medicamento);
  if (f.ordem !== 'recentes') q.set('ordem', f.ordem);
  if (f.pagina > 1) q.set('p', String(f.pagina));
  return q.toString();
}
