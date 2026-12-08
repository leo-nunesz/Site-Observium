import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { publicados } from '../../../lib/conteudo';
import { ordenarEdicoes } from '../../../lib/boletins';
import { slugify } from '../../../lib/texto';
import site from '../../../data/site.json';

export async function GET(contexto: APIContext) {
  const edicoes = ordenarEdicoes(await publicados('boletins'));
  return rss({
    title: `${site.nome}: Boletim`,
    description: 'Novas edições do Boletim Observium.',
    site: contexto.site!,
    items: edicoes.map((b) => ({
      title: b.data.titulo,
      pubDate: b.data.data_publicacao ? new Date(b.data.data_publicacao) : new Date(0),
      description: b.data.apresentacao ?? '',
      link: `/conteudo/boletim/${slugify(b.id)}`,
    })),
    customData: '<language>pt-br</language>',
  });
}
