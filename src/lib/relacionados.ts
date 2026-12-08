export const ROTULO_CATEGORIA: Record<string, string> = {
  divulgacao: 'Divulgação científica',
  materia_boletim: 'Matéria do boletim',
  noticia: 'Notícia',
  covid_19: 'COVID-19 (arquivo)',
};

interface Base { id: string; palavras: string[]; categoria: string }
interface Candidato extends Base { titulo: string }

/** Até `max` artigos parecidos: mais palavras-chave em comum; empate pela mesma categoria; depois os mais recentes. */
export function relacionados(atual: Base, todos: Candidato[], max = 3): Candidato[] {
  const minhas = new Set(atual.palavras.map((p) => p.trim().toLowerCase()));
  return todos
    .filter((o) => o.id !== atual.id)
    .map((o, ordem) => ({
      o, ordem,
      comuns: o.palavras.filter((p) => minhas.has(p.trim().toLowerCase())).length,
      mesma: o.categoria === atual.categoria ? 1 : 0,
    }))
    .sort((a, b) => b.comuns - a.comuns || b.mesma - a.mesma || a.ordem - b.ordem)
    .slice(0, max)
    .map((x) => x.o);
}
