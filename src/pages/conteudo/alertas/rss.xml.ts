import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { publicados, porDataDesc } from '../../../lib/conteudo';
import { slugify } from '../../../lib/texto';
import site from '../../../data/site.json';

export async function GET(contexto: APIContext) {
  const alertas = porDataDesc(await publicados('alertas'), 'data_autoridade');
  return rss({
    title: `${site.nome}: Alertas terapêuticos`,
    description: 'Alertas terapêuticos de autoridades regulatórias, resumidos pela equipe do Observium. Conteúdo informativo; não substitui a avaliação de um profissional de saúde.',
    site: contexto.site!,
    items: alertas.map((a) => ({
      title: a.data.titulo,
      pubDate: new Date(a.data.data_autoridade ?? a.data.data_publicacao ?? 0),
      description: a.data.resumo ?? '',
      link: `/conteudo/alertas/${slugify(a.id)}`,
    })),
    customData: '<language>pt-br</language>',
  });
}
