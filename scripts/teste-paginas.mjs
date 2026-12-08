// TESTE DE PÁGINAS: constrói o site com conteúdo FICTÍCIO (marcado "TESTE"; apagado ao final)
// e confere alertas, artigo, menu e vazamento de rascunhos. Nada daqui vai para o site real.
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { linksQuebrados, violacoesAxe } from './_ajuda.mjs';

const arquivos = [];
const criar = (pasta, nome, fm, corpo = 'Corpo de teste.') => {
  mkdirSync(`src/content/${pasta}`, { recursive: true });
  const f = `src/content/${pasta}/${nome}.md`;
  writeFileSync(f, `---\n${fm.trim()}\n---\n${corpo}\n`);
  arquivos.push(f);
};
const varrer = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? varrer(p) : [p]; });
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'OK    ' : 'FALHOU'} ${msg}`); if (!cond) falhas++; };

try {
  criar('autoridades', 'zz-aut-a', 'nome: Autoridade Fictícia A\nsigla: AFA\npais: País de Teste A\nambito: nacional');
  criar('autoridades', 'zz-aut-b', 'nome: Autoridade Fictícia B\npais: País de Teste B\nambito: nacional');
  const alerta = (n, status, data, med, aut) => criar('alertas', n,
    `titulo: TESTE alerta ${n}\nstatus: ${status}\ndata_publicacao: 2026-01-02\nmedicamentos:\n  - ${med}\nautoridade: src/content/autoridades/${aut}.md\ndata_autoridade: ${data}\nresumo: Resumo fictício ${n}.\nfonte_oficial: https://exemplo.org/${n}`);
  alerta('zz-al-1', 'publicado', '2026-03-10', 'Substância Ácida', 'zz-aut-a');
  alerta('zz-al-2', 'publicado', '2025-05-20', 'Outra Substância', 'zz-aut-b');
  for (let i = 10; i < 33; i++) alerta(`zz-bulk-${i}`, 'publicado', '2024-06-01', `Bulk ${i}`, 'zz-aut-a');
  alerta('zz-al-3', 'rascunho', '2026-04-01', 'SENTINELA-ALERTA-RASCUNHO', 'zz-aut-a');
  criar('alertas-consolidados', 'zz-anual', 'status: publicado\nano: 2025\npdf: /uploads/pdfs/teste.pdf\ndata_publicacao: 2026-01-02');
  const art = (n, status, palavras, cat = 'divulgacao') => criar('artigos', n,
    `titulo: TESTE artigo ${n}\nstatus: ${status}\ndata_publicacao: 2026-02-0${n.slice(-1)}\nresumo: Resumo fictício.\ncategoria: ${cat}\npalavras_chave:\n${palavras.map((p) => '  - ' + p).join('\n')}\nreferencias:\n  - Referência de teste 1`);
  art('zz-ar-1', 'publicado', ['teste', 'um']);
  art('zz-ar-2', 'publicado', ['teste']);
  art('zz-ar-3', 'rascunho', ['teste']);
  const bol = (n, status, data, extra = '', pdf = true) => criar('boletins', n, `titulo: TESTE ${n}\nstatus: ${status}\ndata_publicacao: ${data}\n${pdf ? `pdf: /uploads/pdfs/${n}.pdf\n` : ''}${extra}`);
  bol('zz-bol', 'publicado', '2026-02-01', 'edicao: Edição 99\nmaterias:\n  - src/content/artigos/zz-ar-1.md\n  - src/content/artigos/zz-ar-3.md\n  - src/content/artigos/nao-existe.md');
  bol('zz-bol-old', 'publicado', '2025-06-01');
  bol('zz-bol-esp', 'publicado', '2020-05-01', 'tipo: especial');
  bol('zz-bol-rasc', 'rascunho', '2026-05-01', 'apresentacao: SENTINELA-BOLETIM-RASCUNHO');

  if (existsSync('dist')) rmSync('dist', { recursive: true });
  execSync('npx astro build', { stdio: 'pipe', env: { ...process.env, PUBLIC_MODO_PREVIEW: '0' } });
  const ler = (p) => (existsSync(`dist/${p}`) ? readFileSync(`dist/${p}`, 'utf8') : '');
  const todos = varrer('dist').filter((p) => /\.(html|xml|js)$/.test(p)).map((p) => readFileSync(p, 'utf8')).join('\n');

  const lista = ler('conteudo/alertas/index.html');
  ok((lista.match(/data-ts=/g) || []).length >= 25 && lista.includes('TESTE alerta zz-al-1') && !lista.includes('SENTINELA-ALERTA-RASCUNHO'), 'lista de alertas inclui os 25 de teste (2 + 23 extras) e nenhum rascunho');
  ok(lista.includes('data-ano-padrao="2026"'), 'ano padrão = ano do alerta mais recente');
  ok(lista.includes('<option value="País de Teste A">') && lista.includes('<option value="AFA">') && lista.includes('<option value="Autoridade Fictícia B">'), 'filtros de país e autoridade vêm dos alertas (sigla ou nome)');
  ok(lista.includes('data-med="substancia acida"'), 'medicamento normalizado (sem acento) para a busca');
  ok(lista.includes('2025 (PDF)') && lista.includes('/uploads/pdfs/teste.pdf'), 'documento anual aparece com link');
  ok(lista.includes('Aviso.') && lista.includes('registrados no Brasil'), 'aviso dos alertas presente');
  ok(!todos.includes('SENTINELA-ALERTA-RASCUNHO'), 'alerta em rascunho não vazou');
  ok(existsSync('dist/conteudo/alertas/zz-al-1/index.html') && !existsSync('dist/conteudo/alertas/zz-al-3/index.html'), 'página do alerta publicado existe; a do rascunho não');
  const det = ler('conteudo/alertas/zz-al-1/index.html');
  ok(det.includes('https://exemplo.org/zz-al-1') && det.includes('Ver a fonte oficial') && det.includes('País de Teste A'), 'página do alerta mostra fonte oficial e autoridade');

  const a1 = ler('conteudo/artigos/zz-ar-1/index.html');
  ok(a1.includes('Baixar o PDF da edição') && a1.includes('/uploads/pdfs/zz-bol.pdf'), 'artigo ligado a boletim mostra o PDF da edição');
  ok(a1.includes('Leia também') && a1.includes('TESTE artigo zz-ar-2') && !a1.includes('TESTE artigo zz-ar-3'), 'relacionados: inclui publicado, exclui rascunho');
  ok(!ler('conteudo/artigos/zz-ar-2/index.html').includes('Baixar o PDF'), 'artigo sem boletim não mostra botão de PDF');

  const home = ler('index.html');
  ok(home.includes('data-menu-botao') && home.includes('aria-controls="menu-principal"') && home.includes('aria-expanded="false"'), 'botão de menu do celular com aria-expanded/controls');
  ok(home.includes('>Alertas terapêuticos<') && home.includes('>Contato<'), 'menu mostra páginas prontas');
  ok(['O Observium', 'Conteúdo', 'Publicações', 'Mídia e eventos', 'Contato', 'Boletim Observium', 'Podcast', 'Equipe'].every((n) => home.includes(`>${n}<`)), 'menu mostra todas as seções e subpáginas');
  ok(existsSync('dist/contato/index.html') && existsSync('dist/conteudo/index.html'), 'páginas Contato e Conteúdo existem');
  ok(/<html lang="pt-BR"/.test(home) && home.includes('Pular para o conteúdo'), 'idioma e link "pular para o conteúdo"');


  // ---------- BOLETIM ----------
  const bl = ler('conteudo/boletim/index.html');
  ok(!todos.includes('SENTINELA-BOLETIM-RASCUNHO') && !existsSync('dist/conteudo/boletim/zz-bol-rasc/index.html'), 'boletim em rascunho não vazou (nem a página)');
  ok((bl.match(/Edição atual/g) || []).length === 1 && bl.includes('TESTE zz-bol</a>'), 'lista: exatamente uma "Edição atual", a regular mais recente');
  ok(bl.includes('Edições anteriores') && bl.includes('>2025<') && bl.includes('TESTE zz-bol-old'), 'lista: edições anteriores agrupadas por ano');
  ok(bl.includes('Edições especiais') && bl.includes('TESTE zz-bol-esp'), 'lista: edições especiais em grupo próprio');
  const cartoesBoletim = bl.split('class="cartao-boletim"').slice(1);
  ok(cartoesBoletim.length >= 2 && cartoesBoletim.every((c) => !c.includes('href="/conteudo/boletim/zz-bol"')), 'lista: a atual não se repete entre os cartões');
  const be = ler('conteudo/boletim/zz-bol/index.html');
  ok(be.includes('Ler o PDF') && be.includes('Baixar o PDF') && be.includes('download') && be.includes('/uploads/pdfs/zz-bol.pdf') && be.includes('type="application/pdf"'), 'edição: PDF para ler, baixar e visualizador com alternativa');
  ok(be.includes('Nesta edição') && be.includes('TESTE artigo zz-ar-1') && !be.includes('TESTE artigo zz-ar-3'), 'edição: lista só matérias publicadas (ignora rascunho e referência inexistente)');
  ok(be.includes('Edição anterior') && be.includes('/conteudo/boletim/zz-bol-old') && !be.includes('Próxima edição'), 'edição mais nova: tem "anterior" e não tem "próxima"');
  ok(be.includes('Edição 99'), 'edição: mostra o número da edição');
  const bo = ler('conteudo/boletim/zz-bol-old/index.html');
  ok(!bo.includes('Edição atual') && bo.includes('Próxima edição') && bo.includes('/conteudo/boletim/zz-bol'), 'edição antiga: sem selo "atual" e com link para a próxima');
  ok(ler('conteudo/boletim/zz-bol-esp/index.html').includes('Edição especial'), 'edição especial tem selo próprio');
  ok(a1.includes('/conteudo/boletim/zz-bol') && a1.includes('Matéria da edição'), 'artigo aponta para a página da edição');
  ok(home.includes('Ler o boletim mais recente') && home.includes('href="/conteudo/boletim/zz-bol"'), 'home: botão leva à edição mais recente');
  ok(home.includes('<h2>Boletim Observium</h2>') && home.includes('TESTE zz-bol-old'), 'home: seção do boletim com edições anteriores');

  // ---------- RSS, DADOS ESTRUTURADOS, LINKS ----------
  const rb = ler('conteudo/boletim/rss.xml'), ra = ler('conteudo/alertas/rss.xml');
  ok(rb.includes('<rss') && rb.includes('TESTE zz-bol') && !rb.includes('zz-bol-rasc') && rb.includes('/conteudo/boletim/zz-bol'), 'RSS do boletim: só publicados, com link da edição');
  ok(ra.includes('TESTE alerta zz-al-1') && !ra.includes('SENTINELA-ALERTA-RASCUNHO') && ra.includes('/conteudo/alertas/zz-al-1'), 'RSS dos alertas: só publicados');
  ok(home.includes('application/rss+xml') && home.includes('/conteudo/boletim/rss.xml'), 'páginas anunciam os feeds RSS');
  const ldHome = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  ok(ldHome['@type'] === 'Organization' && ldHome.name === 'Observium' && ldHome.sameAs.length >= 1, 'home tem dados estruturados de Organization');
  const ldArt = JSON.parse(a1.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  ok(ldArt['@type'] === 'Article' && ldArt.headline === 'TESTE artigo zz-ar-1' && ldArt.datePublished.startsWith('2026-02-01'), 'artigo tem dados estruturados de Article');
  ok(/<meta property="og:title"/.test(a1) && /<link rel="canonical"/.test(a1), 'artigo tem Open Graph e canonical');
  const quebrados = linksQuebrados();
  ok(quebrados.length === 0, `nenhum link interno quebrado em todo o site gerado${quebrados.length ? ': ' + quebrados.slice(0, 5).join(' | ') : ''}`);

  // ---------- MENU ANIMADO, LOGO CENTRALIZADO NO CELULAR (estilos e estrutura) ----------
  const css = varrer('dist').filter((p) => p.endsWith('.css')).map((p) => readFileSync(p, 'utf8')).join('\n');
  const dentroDe = (trecho, cabecalho) => {
    const i = css.indexOf(trecho); if (i < 0) return false;
    let prof = 0;
    for (let k = i - 1; k >= 0; k--) {
      if (css[k] === '}') prof++;
      else if (css[k] === '{') { if (prof === 0) { const ini = Math.max(css.lastIndexOf('}', k - 1), -1) + 1; const cab = css.slice(ini, k).replace(/\s/g, ''); return [].concat(cabecalho).some((c) => cab.includes(c)); } prof--; }
    }
    return false;
  };
  ok(css.includes('grid-template-rows:0fr') && css.includes('visibility:hidden') && css.includes('translateY(5px)rotate(45deg)'), 'menu: painel desliza (grid 0fr→1fr), itens somem sem ficar focáveis e o ícone vira "X"');
  ok(css.includes('prefers-reduced-motion') && /prefers-reduced-motion:reduce\)\{\*\{[^}]*transition:none!important/.test(css.replace(/\s/g, '')), 'animações são desligadas para quem prefere menos movimento');
  ok(dentroDe('.marca{flex:0 0 100%;justify-content:center}', ['@media(max-width:640px)', '@media(width<=640px)']), 'celular (até 640px): logo do cabeçalho centralizado');
  ok(dentroDe('.rodape-marca .rodape-logo{width:fit-content;margin:0 auto 16px;display:block}', ['@media(max-width:640px)', '@media(width<=640px)']), 'celular (até 640px): logo do rodapé centralizado');
  ok(home.includes('class="menu-interno"') && home.includes('class="sub-caixa"') && home.includes('style="--i:0"') && home.includes('<line class="l1"'), 'cabeçalho tem a estrutura da animação (painel, caixa dos submenus, ordem dos itens, ícone)');
  ok(home.includes('class="rodape-marca"') && home.includes('class="rodape-logo"'), 'rodapé tem o bloco do logo');

  // ---------- ACESSIBILIDADE AUTOMÁTICA (axe-core) ----------
  for (const pg of ['index.html', 'conteudo/index.html', 'conteudo/alertas/index.html', 'conteudo/alertas/zz-al-1/index.html', 'conteudo/artigos/zz-ar-1/index.html', 'conteudo/boletim/index.html', 'conteudo/boletim/zz-bol/index.html', 'contato/index.html', '404.html']) {
    const v = await violacoesAxe(pg);
    ok(v.length === 0, `acessibilidade (axe) sem violações: ${pg}${v.length ? ' => ' + v.join(' | ') : ''}`);
  }

  // ---------- COMPORTAMENTO NO NAVEGADOR (jsdom) ----------
  const abrirPagina = (arquivo, url) => {
    const html = readFileSync(`dist/${arquivo}`, 'utf8');
    const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window;
    w.matchMedia = () => ({ matches: false, addEventListener() {} });
    w.HTMLElement.prototype.scrollIntoView = () => {};
    for (const m of html.matchAll(/<script type="module"( src="([^"]+)")?>([\s\S]*?)<\/script>/g)) {
      w.eval(m[2] ? readFileSync(`dist${m[2]}`, 'utf8') : m[3]);
    }
    return w;
  };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const visiveis = (w) => [...w.document.querySelectorAll('tbody tr[data-ts]')].filter((tr) => !tr.hidden);
  const mudar = (w, id, valor) => { const el = w.document.getElementById(id); el.value = valor; el.dispatchEvent(new w.Event('change', { bubbles: true })); };
  const texto = (w, sel) => w.document.querySelector(sel).textContent.trim();

  let w = abrirPagina('conteudo/alertas/index.html', 'http://localhost/conteudo/alertas');
  const todasLinhas = [...w.document.querySelectorAll('tbody tr[data-ts]')];
  const totalAlertas = todasLinhas.length;
  const total2026 = todasLinhas.filter((tr) => tr.dataset.ano === '2026').length;
  const totalPaginas = Math.ceil(totalAlertas / 20);
  ok(!w.document.querySelector('[data-form]').hidden, 'filtros aparecem quando há JavaScript');
  ok(visiveis(w).length === Math.min(20, total2026) && texto(w, '[data-contagem]') === `${total2026} alerta${total2026 === 1 ? '' : 's'} encontrado${total2026 === 1 ? '' : 's'}`, `abre filtrado pelo ano mais recente (2026): ${total2026} alertas`);
  ok(texto(w, '[data-chips]').includes('Ano: 2026'), 'chip do filtro ativo "Ano: 2026"');
  mudar(w, 'f-ano', '');
  ok(visiveis(w).length === 20 && texto(w, '[data-contagem]') === `${totalAlertas} alertas encontrados`, `todos os anos: ${totalAlertas} alertas, 20 por página`);
  ok(!w.document.querySelector('[data-pager]').hidden && texto(w, '[data-pagina]') === `Página 1 de ${totalPaginas}`, `paginação aparece: página 1 de ${totalPaginas}`);
  ok(w.document.querySelector('[data-ant]').disabled && !w.document.querySelector('[data-prox]').disabled, '"Anterior" desativado na primeira página');
  w.document.querySelector('[data-prox]').click();
  const espPag2 = Math.min(20, totalAlertas - 20);
  ok(visiveis(w).length === espPag2 && texto(w, '[data-pagina]') === `Página 2 de ${totalPaginas}` && w.location.search.includes('p=2'), `próxima página: ${espPag2} alertas, URL guarda p=2`);
  while (!w.document.querySelector('[data-prox]').disabled && Number(texto(w, '[data-pagina]').match(/\d+/)[0]) < totalPaginas) {
    w.document.querySelector('[data-prox]').click();
  }
  ok(w.document.querySelector('[data-prox]').disabled, '"Próxima" desativado na última página');
  mudar(w, 'f-pais', 'País de Teste B');
  ok(visiveis(w).length === 1 && w.document.querySelector('[data-pager]').hidden && !w.location.search.includes('p='), 'trocar o filtro volta para a página 1 (sem p= na URL)');
  mudar(w, 'f-pais', '');
  mudar(w, 'f-ano', '');
  const med = w.document.getElementById('f-med'); med.value = 'ÁCIDA'; med.dispatchEvent(new w.Event('input', { bubbles: true }));
  await espera(350);
  ok(visiveis(w).length === 1 && w.location.search.includes('med='), 'busca "ÁCIDA" acha "Substância Ácida" (sem acento/caixa) e grava na URL');
  mudar(w, 'f-pais', 'País de Teste B');
  ok(visiveis(w).length === 0 && !w.document.querySelector('[data-vazio]').hidden && w.document.querySelector('table').hidden, 'combinação sem resultado: mensagem e tabela escondida');
  w.document.querySelector('[data-chips] button').click();
  ok(w.document.getElementById('f-pais').value === '' && w.document.getElementById('f-med').value === 'ÁCIDA' && visiveis(w).length === 1, 'botão × do chip remove só aquele filtro (país) e mantém a busca');
  w.document.querySelector('[data-limpar]').click();
  ok(visiveis(w).length === 20 && w.document.querySelector('[data-chips]').children.length === 0, '"Limpar" remove todos os filtros');
  mudar(w, 'f-pais', 'País de Teste A');
  mudar(w, 'f-ordem', 'medicamento');
  const primeiro = w.document.querySelector('tbody tr:not([hidden]) td:nth-child(2) a').textContent.trim();
  ok(primeiro === 'Bulk 10', 'ordenar por medicamento A-Z: primeiro é "Bulk 10"');

  w = abrirPagina('conteudo/alertas/index.html', 'http://localhost/conteudo/alertas?ano=2025&pais=Pa%C3%ADs%20de%20Teste%20B');
  ok(visiveis(w).length === 1 && w.document.getElementById('f-pais').value === 'País de Teste B', 'abrir um link com filtros na URL já mostra o resultado filtrado');

  w = abrirPagina('index.html', 'http://localhost/');
  const botao = w.document.querySelector('[data-menu-botao]'), painel = w.document.getElementById('menu-principal');
  botao.click();
  ok(painel.classList.contains('aberto') && botao.getAttribute('aria-expanded') === 'true' && botao.textContent.includes('Fechar'), 'menu do celular abre (aria-expanded=true, rótulo "Fechar")');
  botao.focus(); w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  ok(!painel.classList.contains('aberto') && botao.getAttribute('aria-expanded') === 'false' && w.document.activeElement === botao, 'Esc fecha o menu e devolve o foco ao botão');
  const item = w.document.querySelector('.nav-item:has([data-sub-toggle])'), alternar = item.querySelector('[data-sub-toggle]');
  alternar.click();
  ok(item.classList.contains('aberto') && alternar.getAttribute('aria-expanded') === 'true', 'seção do menu expande ao tocar na seta');
  alternar.click();
  ok(!item.classList.contains('aberto') && alternar.getAttribute('aria-expanded') === 'false', 'e recolhe no segundo toque');
  w = abrirPagina('conteudo/alertas/index.html', 'http://localhost/conteudo/alertas');
  ok(w.document.querySelector('.nav-item.aberto') !== null && w.document.querySelector('[aria-current="page"]') !== null, 'dentro de Conteúdo, a seção já vem aberta e marcada como página atual');
} finally {
  for (const f of arquivos) rmSync(f, { force: true });
  if (existsSync('dist') && !process.env.KEEP_DIST) rmSync('dist', { recursive: true });
  rmSync('.astro', { recursive: true, force: true });
}
if (falhas) { console.error(`\n${falhas} verificação(ões) falharam.`); process.exit(1); }
console.log('\nOK: páginas conferidas.');
