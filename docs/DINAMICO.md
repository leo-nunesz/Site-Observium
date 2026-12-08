# Recursos dinâmicos: o que está pronto e o que depende de decisão

## Já funciona (sem servidor)
- **Busca geral:** índice estático (Pagefind) gerado a cada publicação; resultados agrupados por tipo. Não depende de banco.
- **Filtros de alertas, busca em publicações, paginação, vídeo/áudio sob demanda:** rodam no navegador.
- **RSS** de boletins e de alertas; **dados estruturados** (Organization, Article); sitemap e robots.
- **Publicação agendada:** o fluxo `publicar.yml` reconstrói o site todo dia às 03:00 UTC (meia-noite em Brasília). Itens com data futura entram no dia certo.

## Ainda NÃO implementado (de propósito): precisa de decisão ou de conta externa
| Recurso | Por que não foi feito | O que precisa ser decidido |
|---|---|---|
| Formulário de contato | Uma mensagem sem destino fica "perdida". Precisa de um provedor para enviar e-mail e de um banco (D1) para guardar. | Provedor de e-mail transacional e e-mail institucional de destino; chaves do Turnstile (antispam). |
| Assinatura do boletim por e-mail | Exige envio de e-mail (confirmação em duas etapas, descadastro) e política de privacidade atualizada (LGPD). | Provedor de e-mail; texto de consentimento; quem envia e quando. |
| Triagem assistida de alertas (feeds de autoridades) | Estudo de viabilidade e termos de uso de cada fonte; só poderia gerar **rascunhos**. | Interesse da equipe e lista de fontes. |
| Preenchimento por DOI | Depende do painel real (Pages CMS Actions), a testar depois do primeiro uso. | Interesse da equipe. |

Quando as decisões forem tomadas, a base técnica prevista é: adaptador `@astrojs/cloudflare` com rotas pontuais `prerender = false` (o resto do site continua estático), D1 para registros, Turnstile no formulário. Regra de projeto mantida: **nenhuma página de conteúdo depende desses serviços para abrir**.
