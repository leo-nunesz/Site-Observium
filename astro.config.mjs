// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SEGURANÇA EDITORIAL: o modo de pré-visualização mostra rascunhos.
// Ele jamais pode rodar na branch de produção. Se rodar, o build falha.
const ramo =
  process.env.WORKERS_CI_BRANCH ||
  process.env.CF_PAGES_BRANCH ||
  process.env.GITHUB_REF_NAME ||
  '';
if (process.env.PUBLIC_MODO_PREVIEW === '1' && ramo === 'main') {
  throw new Error(
    'PUBLIC_MODO_PREVIEW=1 é proibido na branch main (mostraria rascunhos ao público).'
  );
}

export default defineConfig({
  // TROCAR pelo domínio definitivo (decisão D7). Usado em sitemap, canonical e Open Graph.
  site: process.env.SITE_URL || 'https://observium.example.org',
  output: 'static', // Fase 4 adiciona rotas dinâmicas pontuais (contato, boletim por e-mail)
  trailingSlash: 'never',
  integrations: [sitemap()],
});
