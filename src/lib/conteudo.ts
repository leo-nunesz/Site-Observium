import { getCollection, type CollectionKey } from 'astro:content';
import { ehPublico } from './status';

/** true só em branches de revisão (variável definida na Cloudflare, nunca em produção). */
export const MODO_PREVIEW = import.meta.env.PUBLIC_MODO_PREVIEW === '1';

/** Busca uma coleção já filtrada pela regra de publicação. */
export async function publicados<K extends CollectionKey>(nome: K) {
  const todos = await getCollection(nome);
  const agora = new Date();
  return todos.filter((e) => ehPublico(e.data as any, { agora, preview: MODO_PREVIEW }));
}

export function porDataDesc<T extends { data: any }>(lista: T[], campo = 'data_publicacao') {
  return [...lista].sort((a, b) => +new Date(b.data[campo] ?? 0) - +new Date(a.data[campo] ?? 0));
}
