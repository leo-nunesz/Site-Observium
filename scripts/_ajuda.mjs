// Funções comuns dos testes de páginas.
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const varrer = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? varrer(p) : [p]; });

/** Todo link interno (href="/...") das páginas geradas precisa apontar para algo que existe. */
export function linksQuebrados(dist = 'dist') {
  const quebrados = new Set();
  for (const f of varrer(dist).filter((p) => p.endsWith('.html') && !p.includes('/pagefind/'))) {
    const html = readFileSync(f, 'utf8');
    for (const m of html.matchAll(/\shref="(\/[^"#?]*)[^"]*"/g)) {
      const h = decodeURI(m[1]);
      if (h.startsWith('//') || h.startsWith('/uploads/') || h.startsWith('/_astro/') || h.startsWith('/pagefind')) continue;
      const candidatos = [`${dist}${h}`, `${dist}${h}/index.html`, `${dist}${h}.html`];
      if (!candidatos.some((c) => existsSync(c) && statSync(c).isFile())) quebrados.add(`${f.slice(dist.length)} → ${h}`);
    }
  }
  return [...quebrados];
}

import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';
const axeFonte = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

/** Roda o axe-core (verificador de acessibilidade) numa página gerada. Contraste de cor não é medido aqui (exige navegador real). */
export async function violacoesAxe(arquivo, dist = 'dist') {
  const html = readFileSync(`${dist}/${arquivo}`, 'utf8');
  const w = new JSDOM(html, { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true }).window;
  w.eval(axeFonte);
  const r = await w.axe.run(w.document, { rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] });
  return r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}x ${v.nodes[0].target.join(' ')}`);
}
