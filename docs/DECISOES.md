# Decisões técnicas e pendências

## Decisões
| # | Decisão | Situação |
|---|---|---|
| D1 | Renderização estática; rotas dinâmicas só quando houver decisão (ver `DINAMICO.md`) | Assumida |
| D2 | Hospedagem na Cloudflare (Workers com arquivos estáticos); `wrangler.jsonc` pronto | Assumida, validar ao publicar |
| D3 | CMS: Pages CMS para edição, sem etapa de revisão. **O painel com fluxo de revisão (Rascunho, Em revisão, Aprovado, Publicado por Pull Request) foi descartado.** | Decidida |
| D4 | Repositório: `github.com/leo-nunesz/Observium-V2`, **público** | Em uso (ver riscos) |
| D6 | Azul UFRJ #003366 + Montserrat (Manual de Identidade Visual da UFRJ, 2022); logo do Observium nos dois cantos | Assumida |
| D7 | Domínio definitivo | **Pendente** (variável `SITE_URL`, `robots.txt`) |

## Situação editorial: só dois estados
- **Rascunho:** guardado, invisível no site.
- **Publicado:** visível quando a data de publicação chegar (datas futuras agendam).
- O editor que salva como Publicado atualiza o site. A proteção que resta é automática: o fluxo `publicar.yml` só publica se **todos os testes passarem**; se um item publicado estiver incompleto, o site no ar não muda e o GitHub avisa.
- Valores antigos (`em_revisao`, `aprovado`) não existem mais; o build rejeita arquivos com esses valores e nunca os trata como públicos.

## Riscos a conhecer
1. **Repositório público:** rascunhos são legíveis no GitHub por qualquer pessoa. Se for preciso sigilo, tornar o repositório privado (o Pages CMS e a publicação continuam funcionando; sem a etapa de revisão não é preciso nenhum recurso pago do GitHub).
2. **Sem revisão:** um erro de conteúdo publicado vai ao ar sem segunda pessoa olhar. Reversão: o histórico do GitHub permite desfazer qualquer salvamento.
3. **Falha de build silenciosa para o editor:** quem edita não vê a falha; o aviso vai para os administradores do repositório. Vale ter pelo menos dois administradores.

## Versões verificadas
Astro 7.4.13 (Node >= 22.23.4), validação via `astro/zod` (Zod 4), loaders via `astro/loaders`, Pagefind 1.6.

## Regras técnicas importantes
1. **Publicação:** `src/lib/status.ts`. Só `status = publicado` e `data_publicacao <= agora`. Coberta por testes unitários e por teste de ponta a ponta (`npm run test:rascunhos`).
2. **Pré-visualização local:** `PUBLIC_MODO_PREVIEW=1` mostra rascunhos (para quem roda o projeto). O `astro.config.mjs` aborta o build se isso ocorrer na branch `main`.
3. **Agendamento:** a data é comparada no momento do build (UTC). O build diário roda às 03:00 UTC (meia-noite em Brasília).
4. **Pages CMS reescreve o arquivo** só com os campos do `.pages.yml`. Por isso `src/content.config.ts` e `.pages.yml` devem ficar sincronizados.
5. **Lattes:** guardamos só o ID de 16 números; a URL é montada no site.
6. **Menu:** `src/lib/menu.ts`; itens com `pronto: false` não aparecem.
7. **Busca:** Pagefind (índice estático). Só entram páginas de conteúdo publicadas (marcadas com `tipoBusca`).
8. **Vídeo e áudio:** só YouTube, Spotify e Vimeo; o endereço é reconstruído a partir do identificador; só carrega após o clique; iframe com `sandbox`.
9. **Menu do celular:** abre com animação (painel desliza, itens entram em sequência, ícone vira "X"); desligada para quem prefere menos movimento. Em telas de até 640 px, o logo do cabeçalho e o do rodapé ficam centralizados.
10. **Páginas legais:** têm texto padrão (descrevem o site como é hoje) e podem ser trocadas pelo painel. **Precisam de revisão pela UFRJ.**

## A validar no primeiro uso real do painel
- Nome do arquivo gerado por `filename: "{primary}.md"` com acentos e títulos repetidos.
- Valor guardado pelos campos `reference` (o site extrai o id do caminho; ver `idDeReferencia`).
- `commit.identity: user` registrando o autor correto.
- Fidelidade do editor de texto (referências, listas, tabelas) e envio de PDFs grandes.
- Imagens: hoje servidas como enviadas, com carregamento tardio; otimização automática depende de como o Pages CMS guarda os arquivos.

## Limites dos testes automáticos
O axe-core (23 páginas) não mede contraste de cor; os testes de navegador são simulados (jsdom). Faltam: navegador real (principalmente celular), leitor de tela e medição de contraste.

## Não feito
Migração de conteúdo do site antigo (precisa de acesso de rede ao Wix), publicação na Cloudflare (conta, token e domínio) e recursos dinâmicos que dependem de decisão (`DINAMICO.md`).
