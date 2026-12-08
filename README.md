# Observium UFRJ — portal

Portal do Observatório de Vigilância e Uso de Medicamentos da Faculdade de Farmácia da UFRJ.

**Estado atual: Fases 2 e 3 concluídas (todas as páginas públicas) e parte da Fase 4 (busca, RSS, agendamento).** Já existem: projeto Astro 7, modelo de conteúdo validado,
painel de edição (Pages CMS) configurado, regra de publicação testada, CI, cabeçalho com menu para celular,
lista de alertas com filtros, página de alerta, página de artigo, Boletim (lista, edição, PDF), Recomendações, O Observium (quem somos, equipe, linhas, corpo editorial), Publicações (com busca por autor e título), Mídia e eventos (entrevistas, eventos, podcast), busca geral, páginas legais e Contato. A publicação
na Cloudflare (Fase 6), a migração do conteúdo do site antigo e os recursos dinâmicos que dependem de decisões
(`docs/DINAMICO.md`) ainda **não** foram feitos. Veja `docs/DECISOES.md`.

## Como rodar

Requisito: Node.js 22.23.4 ou mais novo.

```bash
npm install
npm run dev            # site local em http://localhost:4321 (só conteúdo publicado)
npm run dev:preview    # igual, mas mostra rascunhos com selo de status
npm run build          # gera o site em dist/
npm test               # testes das regras de publicação
npm run test:rascunhos # prova que rascunhos NÃO vão para o site
npm run test:paginas   # constrói com conteúdo fictício e testa páginas, filtros, busca, RSS, links e acessibilidade (axe)
npm run check          # tipos e validação do conteúdo
```

## Como o conteúdo funciona

- Todo conteúdo é um arquivo em `src/content/<coleção>/` (ou `src/data/site.json`).
- O painel visual (Pages CMS) edita esses arquivos; quem edita **não precisa** mexer em Markdown nem em código.
- Só aparece no site o que tem situação **Publicado** e data de publicação já chegada.
  Rascunho fica guardado, mas invisível.
- Se um item "Publicado" estiver sem campo obrigatório, o build falha com mensagem em português.

## Como publicar uma alteração

Não há etapa de revisão no painel: **quem salva como "Publicado" atualiza o site**. O passo a passo:

1. Quem edita usa o painel (Pages CMS) e salva. Cada salvamento é registrado no GitHub, com o nome de quem editou.
2. O GitHub roda os testes (`ci.yml`). Depois de configurada a Cloudflare, também publica o site em poucos minutos (`publicar.yml`, que fica desligado até existir a variável `PUBLICAR_ATIVO = true`).
3. Se algo estiver errado (por exemplo, um item "Publicado" sem campo obrigatório), os testes falham e **o site no ar não muda**. O administrador recebe o aviso de falha do GitHub e a mensagem diz qual campo falta.

Para esconder algo, mude a situação para **Rascunho**. Detalhes em `docs/DECISOES.md`. Guia para editores: `docs/GUIA-EDITORES.md`.

## Estrutura

```
.pages.yml              painel do Pages CMS (campos em português)
src/content.config.ts   modelo de conteúdo (campos, regras, obrigatoriedade)
src/content/            conteúdo (um arquivo por registro)
src/data/site.json      informações institucionais (contato, redes, avisos)
src/lib/status.ts       regra de publicação (testada)
src/layouts, components, pages, styles
scripts/ tests/         testes de segurança editorial
docs/                   decisões, guia de editores
.github/workflows/      validação automática
```

## Regra de ouro ao mudar o modelo

Os nomes dos campos em `src/content.config.ts` e em `.pages.yml` precisam ser **iguais**.
Ao salvar, o Pages CMS reescreve o arquivo só com os campos que conhece: um campo existente no
conteúdo mas ausente no `.pages.yml` seria apagado.

## Como uma página nova entra no menu

O menu vive em `src/lib/menu.ts`. Cada item tem `pronto: false` até a página existir; itens não prontos
**não aparecem** (nem no desktop, nem no celular), para não haver link quebrado. Ao concluir uma página,
troque para `pronto: true`. Um teste garante que nenhuma página não pronta apareça no menu.

## Filtros de alertas

A lista (`/conteudo/alertas`) é gerada no build com todos os alertas publicados. No navegador, um pequeno
script filtra por ano, país, autoridade e medicamento (sem acento e sem diferenciar maiúsculas), ordena,
pagina de 20 em 20 e guarda os filtros no endereço (o link filtrado pode ser compartilhado). Sem JavaScript,
a lista completa continua visível e legível. A lógica está em `src/lib/filtro-alertas.ts` e é testada.

## Boletim

- A **edição atual** é a edição *regular* publicada mais recente (edições *especiais*, como a série COVID-19, ficam num grupo próprio).
- A lista agrupa as edições anteriores por ano. Cada edição tem página própria com leitura e download do PDF, as matérias vinculadas (só as publicadas) e links para a edição anterior e a próxima.
- Para publicar uma nova edição pelo painel: **Boletins → Novo**, preencha título, data, capa e **PDF** (obrigatório), vincule as matérias e mude a situação. A página inicial passa a destacar a nova edição sozinha.
- Lógica em `src/lib/boletins.ts` (testada).

## Busca, RSS e agendamento
- `npm run build` gera o site e, em seguida, o índice de busca (Pagefind). Em `npm run dev` a busca não tem índice: ela funciona no site gerado (`npm run build && npm run preview`).
- Feeds: `/conteudo/boletim/rss.xml` e `/conteudo/alertas/rss.xml`.
- O fluxo `.github/workflows/publicar.yml` publica quando algo entra na `main` e todo dia às 03:00 UTC, para liberar conteúdo agendado.
