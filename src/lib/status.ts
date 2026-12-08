/**
 * REGRA DE PUBLICAÇÃO (lógica pura, testável sem o Astro).
 * Um conteúdo só é público quando:
 *   1) status === "publicado"; e
 *   2) a data de publicação, se existir, já chegou.
 * No modo pré-visualização tudo aparece, com selo de status.
 */
export type Status = 'rascunho' | 'publicado';

export interface Itemizavel {
  status?: string;
  data_publicacao?: Date | string | null;
}

export function ehPublico(
  dados: Itemizavel,
  opcoes: { agora?: Date; preview?: boolean } = {}
): boolean {
  if (opcoes.preview) return true;
  if (dados.status !== 'publicado') return false;
  if (dados.data_publicacao) {
    const quando = new Date(dados.data_publicacao);
    if (Number.isNaN(quando.getTime())) return false;
    if (quando.getTime() > (opcoes.agora ?? new Date()).getTime()) return false;
  }
  return true;
}

export const ROTULO_STATUS: Record<Status, string> = {
  rascunho: 'Rascunho',
  publicado: 'Publicado',
};
