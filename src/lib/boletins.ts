/**
 * Organização das edições do Boletim (lógica pura, testada).
 * - "Edição atual" = a edição REGULAR mais recente (se não houver regular, a mais recente de qualquer tipo).
 * - "Anteriores" = demais regulares; "Especiais" = edições especiais (ex.: série COVID-19).
 */
export interface BoletimBase {
  id: string;
  data: { tipo?: string; data_publicacao?: Date | string | null; titulo: string };
}

const quando = (b: BoletimBase) => (b.data.data_publicacao ? new Date(b.data.data_publicacao).getTime() : 0);

export function ordenarEdicoes<T extends BoletimBase>(lista: T[]): T[] {
  return [...lista].sort((a, b) => quando(b) - quando(a) || a.data.titulo.localeCompare(b.data.titulo, 'pt-BR'));
}

export function organizar<T extends BoletimBase>(lista: T[]) {
  const todas = ordenarEdicoes(lista);
  const regulares = todas.filter((b) => b.data.tipo !== 'especial');
  const atual = regulares[0] ?? todas[0];
  return {
    todas,
    atual: atual as T | undefined,
    anteriores: regulares.filter((b) => b !== atual),
    especiais: todas.filter((b) => b.data.tipo === 'especial' && b !== atual),
  };
}

export function agruparPorAno<T extends BoletimBase>(lista: T[]): { ano: number | null; itens: T[] }[] {
  const grupos = new Map<number | null, T[]>();
  for (const b of lista) {
    const ano = b.data.data_publicacao ? new Date(b.data.data_publicacao).getUTCFullYear() : null;
    grupos.set(ano, [...(grupos.get(ano) ?? []), b]);
  }
  return [...grupos.entries()].sort((a, b) => (b[0] ?? 0) - (a[0] ?? 0)).map(([ano, itens]) => ({ ano, itens }));
}

/** Edição imediatamente mais antiga e mais nova, na ordem cronológica de todas as edições. */
export function vizinhas<T extends BoletimBase>(todas: T[], id: string) {
  const i = todas.findIndex((b) => b.id === id);
  return { anterior: i >= 0 ? todas[i + 1] : undefined, proxima: i > 0 ? todas[i - 1] : undefined };
}
