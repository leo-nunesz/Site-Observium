import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * MODELO DE CONTEÚDO DO OBSERVIUM
 * Cada coleção = uma pasta em src/content/<nome>/ com um arquivo .md por registro.
 * Os nomes de campo (sem acento) são os mesmos do painel (.pages.yml).
 * Se mudar um campo aqui, mude também no .pages.yml.
 *
 * Validação progressiva: rascunhos podem estar incompletos; um item
 * com status "publicado" precisa dos campos essenciais, senão o build falha
 * (e o erro aparece no Pull Request, antes de ir ao ar).
 */

export const STATUS = ['rascunho', 'publicado'] as const;

const texto = z.string().trim();
const lista = z.array(z.string()).default([]);
const dataOpc = z.coerce.date().optional();

/** Campos comuns às coleções editoriais */
const comum = {
  status: z.enum(STATUS).default('rascunho'),
  data_publicacao: dataOpc,
};

/** Exige campos quando o item está publicado */
function exigirNaPublicacao<S extends z.ZodObject<any>>(schema: S, campos: (keyof z.infer<S> & string)[]) {
  return schema.superRefine((d: any, ctx) => {
    if (d.status !== 'publicado') return;
    for (const c of campos) {
      const v = d[c];
      const vazio = v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
      if (vazio) {
        ctx.addIssue({
          code: 'custom',
          path: [c],
          message: `Campo obrigatório para publicar: "${c}".`,
        });
      }
    }
  });
}

const colecao = <S extends z.ZodType>(pasta: string, schema: S) =>
  defineCollection({ loader: glob({ pattern: '**/*.md', base: `./src/content/${pasta}` }), schema });

const artigos = colecao(
  'artigos',
  exigirNaPublicacao(
    z.object({
      ...comum,
      titulo: texto,
      subtitulo: texto.optional(),
      autores: lista,
      categoria: z.enum(['materia_boletim', 'covid_19', 'divulgacao', 'noticia']).default('divulgacao'),
      imagem_capa: z.string().optional(),
      imagem_alt: texto.optional(),
      resumo: texto.optional(),
      palavras_chave: lista,
      referencias: lista,
      destaque: z.boolean().default(false),
    }),
    ['titulo', 'data_publicacao', 'resumo']
  )
);

const boletins = colecao(
  'boletins',
  exigirNaPublicacao(
    z.object({
      ...comum,
      titulo: texto,
      edicao: texto.optional(),
      tipo: z.enum(['regular', 'especial']).default('regular'),
      apresentacao: texto.optional(),
      capa: z.string().optional(),
      capa_alt: texto.optional(),
      pdf: z.string().optional(),
      materias: lista, // caminhos de artigos (campo "reference" do Pages CMS)
    }),
    ['titulo', 'data_publicacao', 'pdf']
  )
);

const autoridades = colecao(
  'autoridades',
  z.object({
    nome: texto,
    sigla: texto.optional(),
    pais: texto,
    ambito: z.enum(['nacional', 'supranacional']).default('nacional'),
    site: z.url().optional(),
  })
);

const alertas = colecao(
  'alertas',
  exigirNaPublicacao(
    z.object({
      ...comum,
      titulo: texto,
      medicamentos: lista,
      autoridade: z.string().optional(), // caminho de uma autoridade
      data_autoridade: dataOpc, // data em que a autoridade publicou
      data_atualizacao: dataOpc,
      resumo: texto.optional(),
      fonte_oficial: z.url().optional(),
      referencias: lista,
    }),
    ['titulo', 'medicamentos', 'autoridade', 'data_autoridade', 'resumo', 'fonte_oficial']
  )
);

const alertasConsolidados = colecao(
  'alertas-consolidados',
  exigirNaPublicacao(
    z.object({ status: z.enum(STATUS).default('rascunho'), ano: z.number().int(), pdf: z.string().optional(), observacao: texto.optional(), data_publicacao: dataOpc }),
    ['ano', 'pdf']
  )
);

const publicacoes = colecao(
  'publicacoes-cientificas',
  exigirNaPublicacao(
    z.object({
      status: z.enum(STATUS).default('rascunho'),
      data_publicacao: dataOpc,
      titulo: texto,
      autores: lista,
      periodico: texto.optional(),
      ano: z.number().int().optional(),
      doi: z.string().optional(),
      link: z.url().optional(),
      resumo: texto.optional(),
      citacao_original: texto.optional(), // texto como estava no site antigo, para conferência
    }),
    ['titulo', 'autores', 'periodico', 'ano']
  )
);

const producaoTecnica = colecao(
  'producao-tecnica',
  exigirNaPublicacao(
    z.object({
      status: z.enum(STATUS).default('rascunho'),
      data_publicacao: dataOpc,
      titulo: texto,
      tipo: z.enum(['manual', 'guia', 'material_didatico', 'entrevista', 'outro']).default('outro'),
      autores: lista,
      ano: z.number().int().optional(),
      descricao: texto.optional(),
      link: z.url().optional(),
      pdf: z.string().optional(),
    }),
    ['titulo', 'ano']
  )
);

const recomendacoes = colecao(
  'recomendacoes',
  exigirNaPublicacao(
    z.object({ ...comum, titulo: texto, referencia: texto.optional(), link: z.url().optional(), capa: z.string().optional(), capa_alt: texto.optional() }),
    ['titulo', 'data_publicacao', 'referencia']
  )
);

const midia = {
  ...comum,
  titulo: texto,
  descricao: texto.optional(),
  participantes: lista,
  data: dataOpc,
  imagem: z.string().optional(),
  imagem_alt: texto.optional(),
  link: z.url().optional(),
  embed_url: z.url().optional(), // link de incorporação (YouTube, plataforma de podcast)
};
const entrevistas = colecao('entrevistas', exigirNaPublicacao(z.object(midia), ['titulo', 'data', 'data_publicacao']));
const eventos = colecao('eventos', exigirNaPublicacao(z.object({ ...midia, local: texto.optional() }), ['titulo', 'data', 'data_publicacao']));
const podcasts = colecao('podcasts', exigirNaPublicacao(z.object(midia), ['titulo', 'data', 'data_publicacao']));

const equipe = colecao(
  'equipe',
  exigirNaPublicacao(
    z.object({
      status: z.enum(STATUS).default('rascunho'),
      data_publicacao: dataOpc,
      nome: texto,
      vinculo: texto.optional(), // texto livre, como no site antigo (ex.: "Docente, Faculdade de Farmácia")
      minibio: texto.optional(),
      lattes_id: z.string().regex(/^\d{16}$/, 'O ID Lattes tem 16 números.').optional(),
      foto: z.string().optional(),
      foto_alt: texto.optional(),
      grupos: z.array(z.enum(['equipe_permanente', 'corpo_editorial', 'edicao_grafica'])).default([]),
      ordem: z.number().int().default(100),
    }),
    ['nome', 'grupos']
  )
);

const linhas = colecao(
  'linhas-de-pesquisa',
  exigirNaPublicacao(z.object({ status: z.enum(STATUS).default('rascunho'), data_publicacao: dataOpc, titulo: texto, resumo: texto.optional(), ordem: z.number().int().default(100) }), ['titulo', 'resumo'])
);

const linksUteis = colecao(
  'links-uteis',
  exigirNaPublicacao(
    z.object({ status: z.enum(STATUS).default('rascunho'), data_publicacao: dataOpc, nome: texto, url: z.url().optional(), ambito: z.enum(['nacional', 'internacional']).default('nacional'), ordem: z.number().int().default(100), verificado_em: dataOpc }),
    ['nome', 'url']
  )
);

const paginas = colecao(
  'paginas',
  z.object({ status: z.enum(STATUS).default('rascunho'), data_publicacao: dataOpc, titulo: texto, resumo: texto.optional() })
);

export const collections = {
  artigos,
  boletins,
  autoridades,
  alertas,
  'alertas-consolidados': alertasConsolidados,
  'publicacoes-cientificas': publicacoes,
  'producao-tecnica': producaoTecnica,
  recomendacoes,
  entrevistas,
  eventos,
  podcasts,
  equipe,
  'linhas-de-pesquisa': linhas,
  'links-uteis': linksUteis,
  paginas,
};
