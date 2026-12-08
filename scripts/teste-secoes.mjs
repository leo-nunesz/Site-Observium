// TESTE DAS SEÇÕES: O Observium, Publicações, Mídia e eventos, Recomendações, busca e páginas legais.
// Usa conteúdo FICTÍCIO (marcado "TESTE"), apagado ao final.
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { linksQuebrados, varrer, violacoesAxe } from './_ajuda.mjs';

const arquivos = [];
const criar = (pasta, nome, fm, corpo = 'Corpo de teste.') => {
  mkdirSync(`src/content/${pasta}`, { recursive: true });
  const f = `src/content/${pasta}/${nome}.md`;
  writeFileSync(f, `---\n${fm.trim()}\n---\n${corpo}\n`);
  arquivos.push(f);
};
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? 'OK    ' : 'FALHOU'} ${m}`); if (!c) falhas++; };
const ler = (p) => (existsSync(`dist/${p}`) ? readFileSync(`dist/${p}`, 'utf8') : '');

try {
  // equipe
  const pessoa = (n, status, grupos, extra = '') => criar('equipe', n, `nome: TESTE ${n}\nstatus: ${status}\ngrupos:\n${grupos.map((g) => '  - ' + g).join('\n')}\n${extra}`);
  pessoa('zz-p1', 'publicado', ['equipe_permanente'], 'lattes_id: "1234567890123456"\nvinculo: Vínculo de teste\nordem: 2');
  pessoa('zz-p0', 'publicado', ['equipe_permanente'], 'ordem: 1');
  pessoa('zz-p2', 'publicado', ['corpo_editorial']);
  pessoa('zz-p3', 'publicado', ['edicao_grafica']);
  pessoa('zz-p4', 'rascunho', ['equipe_permanente', 'corpo_editorial'], 'minibio: SENTINELA-EQUIPE-RASCUNHO');
  criar('linhas-de-pesquisa', 'zz-l1', 'titulo: TESTE linha 1\nstatus: publicado\nresumo: Resumo da linha 1.', 'Texto longo da linha SEMENTE-LINHA.');
  criar('linhas-de-pesquisa', 'zz-l2', 'titulo: TESTE linha 2\nstatus: publicado\nresumo: Resumo da linha 2.', '');
  criar('linhas-de-pesquisa', 'zz-l3', 'titulo: TESTE linha rascunho\nstatus: rascunho\nresumo: SENTINELA-LINHA-RASCUNHO', '');
  criar('paginas', 'quem-somos', 'titulo: TESTE Quem somos\nstatus: publicado', 'TEXTO-DE-QUEM-SOMOS-VINDO-DO-PAINEL');
  criar('paginas', 'acessibilidade', 'titulo: Acessibilidade em rascunho\nstatus: rascunho', 'SENTINELA-PAGINA-RASCUNHO');
  // publicações
  const pub = (n, status, ano, autores, titulo, extra = '') => criar('publicacoes-cientificas', n, `titulo: ${titulo}\nstatus: ${status}\nano: ${ano}\nperiodico: Periódico de Teste\nautores:\n${autores.map((a) => '  - ' + a).join('\n')}\n${extra}`);
  pub('zz-pub1', 'publicado', 2024, ['Azeredo, TB'], 'TESTE vigilância de medicamentos', 'doi: https://doi.org/10.1000/teste1\nlink: https://exemplo.org/a');
  pub('zz-pub2', 'publicado', 2021, ['Silva, AB', 'Lima, CD'], 'TESTE ácido tranexâmico');
  pub('zz-pub3', 'publicado', 2021, ['Souza, EF'], 'TESTE outro estudo', 'resumo: Resumo do estudo de teste.');
  pub('zz-pub4', 'rascunho', 2025, ['Fantasma, X'], 'SENTINELA-PUB-RASCUNHO');
  criar('producao-tecnica', 'zz-pt1', 'titulo: TESTE manual técnico\nstatus: publicado\nano: 2019\ntipo: manual\nlink: https://exemplo.org/manual\npdf: /uploads/pdfs/manual.pdf');
  criar('recomendacoes', 'zz-rec1', 'titulo: TESTE recomendação\nstatus: publicado\ndata_publicacao: 2026-03-01\nreferencia: Referência da recomendação de teste.\nlink: https://exemplo.org/rec');
  criar('recomendacoes', 'zz-rec2', 'titulo: SENTINELA-REC-RASCUNHO\nstatus: rascunho');
  // mídia
  const midia = (col, n, status, data, extra = '') => criar(col, n, `titulo: TESTE ${n}\nstatus: ${status}\ndata_publicacao: 2026-01-01\ndata: ${data}\n${extra}`);
  midia('entrevistas', 'zz-ent1', 'publicado', '2026-02-02', 'embed_url: https://www.youtube.com/watch?v=dQw4w9WgXcQ\nparticipantes:\n  - Fulana de Teste');
  midia('entrevistas', 'zz-ent2', 'publicado', '2026-02-03', 'embed_url: https://evil.example/embed/x\nlink: https://exemplo.org/ent2');
  midia('entrevistas', 'zz-ent3', 'rascunho', '2026-02-04', 'descricao: SENTINELA-ENT-RASCUNHO');
  midia('eventos', 'zz-ev-futuro', 'publicado', '2099-01-01', 'local: Local de Teste');
  midia('eventos', 'zz-ev-passado', 'publicado', '2020-01-01');
  midia('eventos', 'zz-ev-rasc', 'rascunho', '2099-02-02', 'descricao: SENTINELA-EV-RASCUNHO');
  midia('podcasts', 'zz-pod1', 'publicado', '2026-03-03', 'embed_url: https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk');

  if (existsSync('dist')) rmSync('dist', { recursive: true });
  execSync('npx astro build', { stdio: 'pipe', env: { ...process.env, PUBLIC_MODO_PREVIEW: '0' } });
  const saidaPf = execSync('npx pagefind --site dist', { encoding: 'utf8' });
  const todos = varrer('dist').filter((p) => /\.(html|xml|js)$/.test(p) && !p.includes('/pagefind/')).map((p) => readFileSync(p, 'utf8')).join('\n');

  for (const marca of ['SENTINELA-EQUIPE-RASCUNHO', 'SENTINELA-LINHA-RASCUNHO', 'SENTINELA-PAGINA-RASCUNHO', 'SENTINELA-PUB-RASCUNHO', 'SENTINELA-REC-RASCUNHO', 'SENTINELA-ENT-RASCUNHO', 'SENTINELA-EV-RASCUNHO'])
    ok(!todos.includes(marca), `rascunho não vazou: ${marca}`);
  ok(!existsSync('dist/midia-e-eventos/entrevistas/zz-ent3/index.html') && !existsSync('dist/conteudo/recomendacoes/zz-rec2/index.html'), 'páginas de detalhe de rascunhos não existem');

  const cont = (p, ...trechos) => trechos.every((t) => ler(p).includes(t));
  ok(cont('o-observium/index.html', 'Quem somos', 'Equipe', 'Linhas de pesquisa', 'Corpo editorial'), 'hub O Observium lista as 4 subpáginas');
  ok(cont('publicacoes/index.html', 'Artigos científicos da equipe', 'Produção técnica da equipe'), 'hub Publicações lista as 2 subpáginas');
  ok(cont('midia-e-eventos/index.html', 'Entrevistas', 'Eventos', 'Podcast'), 'hub Mídia e eventos lista as 3 subpáginas');
  ok(cont('conteudo/index.html', 'Boletim Observium', 'Alertas terapêuticos', 'Recomendações bibliográficas', 'Artigos e matérias'), 'hub Conteúdo lista as 4 subpáginas');

  const eq = ler('o-observium/equipe/index.html');
  ok(eq.includes('TESTE zz-p1') && eq.includes('href="http://lattes.cnpq.br/1234567890123456"') && !eq.includes('TESTE zz-p2'), 'equipe: só o grupo "equipe permanente", com Lattes montado a partir do ID');
  ok(eq.indexOf('TESTE zz-p0') < eq.indexOf('TESTE zz-p1'), 'equipe: respeita a ordem de exibição');
  const ce = ler('o-observium/corpo-editorial/index.html');
  ok(ce.includes('TESTE zz-p2') && ce.includes('Edição gráfica') && ce.includes('TESTE zz-p3') && !ce.includes('TESTE zz-p1'), 'corpo editorial: editorial e edição gráfica separados');
  ok(cont('o-observium/quem-somos/index.html', 'TEXTO-DE-QUEM-SOMOS-VINDO-DO-PAINEL'), 'quem somos usa o texto publicado no painel');
  ok(cont('acessibilidade/index.html', 'Navegação completa por teclado') && !ler('acessibilidade/index.html').includes('Acessibilidade em rascunho'), 'acessibilidade: página em rascunho é ignorada e vale o texto padrão');
  ok(cont('politica-de-privacidade/index.html', 'não possui cadastro'), 'política de privacidade com texto padrão');
  const li = ler('o-observium/linhas-de-pesquisa/index.html');
  ok(li.includes('TESTE linha 1') && li.includes('SEMENTE-LINHA') && (li.match(/Saiba mais/g) || []).length === 1, 'linhas: "Saiba mais" só quando há texto');

  const pubs = ler('publicacoes/artigos-cientificos/index.html');
  ok(pubs.indexOf('>2024<') > 0 && pubs.indexOf('>2024<') < pubs.indexOf('>2021<'), 'publicações: anos do mais novo ao mais antigo');
  ok(pubs.includes('href="https://doi.org/10.1000/teste1"') && pubs.includes('DOI: 10.1000/teste1'), 'publicações: DOI vira link, mesmo colado como URL');
  ok((pubs.match(/class="pub"/g) || []).length === 3 && pubs.includes('data-busca="'), 'publicações: 3 itens publicados com texto de busca');
  ok(cont('publicacoes/producao-tecnica/index.html', 'TESTE manual técnico', 'Manual', 'Abrir o PDF', 'Acessar o link'), 'produção técnica: tipo, PDF e link');
  ok(cont('conteudo/recomendacoes/index.html', 'TESTE recomendação') && cont('conteudo/recomendacoes/zz-rec1/index.html', 'Acessar o material', 'Referência da recomendação'), 'recomendações: lista e detalhe');

  ok(cont('midia-e-eventos/eventos/index.html', 'Próximos eventos', 'Eventos anteriores') && ler('midia-e-eventos/eventos/index.html').indexOf('zz-ev-futuro') < ler('midia-e-eventos/eventos/index.html').indexOf('Eventos anteriores'), 'eventos: futuros e anteriores separados');
  ok(cont('midia-e-eventos/eventos/zz-ev-futuro/index.html', 'Local de Teste'), 'evento mostra o local');
  const e1 = ler('midia-e-eventos/entrevistas/zz-ent1/index.html');
  ok(e1.includes('<div class="embed"') && e1.includes('data-src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"') && !e1.includes('<iframe'), 'entrevista: vídeo do YouTube vira endereço sem cookies e NÃO carrega antes do clique');
  const e2 = ler('midia-e-eventos/entrevistas/zz-ent2/index.html');
  ok(!e2.includes('<div class="embed"') && !e2.includes('evil.example/embed') && e2.includes('Acessar o link original'), 'entrevista com endereço de provedor desconhecido: sem embed; mantém o link');
  ok(cont('midia-e-eventos/podcast/zz-pod1/index.html', 'data-provedor="Spotify"', 'https://open.spotify.com/embed/episode/4rOoJ6Egrf8K2IrywzwOMk'), 'podcast: áudio do Spotify');
  ok(cont('busca/index.html', 'role="search"', 'data-resultados'), 'página de busca existe');
  ok(cont('index.html', 'action="/busca"') && cont('index.html', 'id="q-cab"'), 'cabeçalho tem o campo de busca');

  const m = saidaPf.match(/Indexed (\d+) pages/), f = saidaPf.match(/Indexed (\d+) filter/);
  ok(m && Number(m[1]) >= 12, `índice de busca: ${m ? m[1] : '?'} páginas indexadas (esperado ao menos 12, só publicadas)`);
  ok(f && Number(f[1]) >= 1 && existsSync('dist/pagefind/pagefind.js'), 'índice de busca com o filtro "tipo" e arquivo pagefind.js gerado');
  const q = linksQuebrados();
  ok(q.length === 0, `nenhum link interno quebrado${q.length ? ': ' + q.slice(0, 6).join(' | ') : ''}`);

  // ---------- ACESSIBILIDADE AUTOMÁTICA (axe-core) ----------
  for (const pg of ['o-observium/equipe/index.html', 'o-observium/corpo-editorial/index.html', 'o-observium/linhas-de-pesquisa/index.html', 'o-observium/quem-somos/index.html', 'publicacoes/artigos-cientificos/index.html', 'publicacoes/producao-tecnica/index.html', 'conteudo/recomendacoes/index.html', 'conteudo/recomendacoes/zz-rec1/index.html', 'midia-e-eventos/entrevistas/zz-ent1/index.html', 'midia-e-eventos/eventos/index.html', 'midia-e-eventos/podcast/zz-pod1/index.html', 'busca/index.html', 'politica-de-privacidade/index.html', 'acessibilidade/index.html']) {
    const v = await violacoesAxe(pg);
    ok(v.length === 0, `acessibilidade (axe) sem violações: ${pg}${v.length ? ' => ' + v.join(' | ') : ''}`);
  }

  // ----- comportamento no navegador (jsdom) -----
  const abrir = (arquivo, url) => {
    const html = readFileSync(`dist/${arquivo}`, 'utf8');
    const w = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true }).window;
    w.matchMedia = () => ({ matches: false, addEventListener() {} });
    for (const mm of html.matchAll(/<script type="module"( src="([^"]+)")?>([\s\S]*?)<\/script>/g)) w.eval(mm[2] ? readFileSync(`dist${mm[2]}`, 'utf8') : mm[3]);
    return w;
  };
  const vis = (w) => [...w.document.querySelectorAll('.pub')].filter((x) => !x.hidden);
  const digitar = (w, v) => { const c = w.document.getElementById('q-pub'); c.value = v; c.dispatchEvent(new w.Event('input', { bubbles: true })); };
  let w = abrir('publicacoes/artigos-cientificos/index.html', 'http://localhost/publicacoes/artigos-cientificos');
  ok(!w.document.querySelector('[data-busca-bloco]').hidden && vis(w).length === 3, 'publicações: campo de busca aparece com JavaScript; 3 itens visíveis');
  digitar(w, 'AZEREDO');
  ok(vis(w).length === 1 && w.document.querySelector('[data-contagem]').textContent === '1 artigo encontrado' && w.location.search.includes('q=AZEREDO'), 'busca por autor (sem diferenciar caixa) e guarda na URL');
  digitar(w, 'tranexamico 2021');
  ok(vis(w).length === 1 && vis(w)[0].textContent.includes('tranexâmico'), 'busca combina título sem acento + ano');
  ok([...w.document.querySelectorAll('.pub-grupo')].filter((g) => !g.hidden).length === 1, 'anos sem resultado são escondidos');
  digitar(w, 'inexistente');
  ok(vis(w).length === 0 && !w.document.querySelector('[data-vazio]').hidden, 'sem resultado: mensagem');
  digitar(w, '');
  ok(vis(w).length === 3 && !w.location.search.includes('q='), 'limpar a busca mostra tudo');
  w = abrir('publicacoes/artigos-cientificos/index.html', 'http://localhost/publicacoes/artigos-cientificos?q=silva');
  ok(vis(w).length === 1 && w.document.getElementById('q-pub').value === 'silva', 'link com ?q= já abre filtrado');

  w = abrir('midia-e-eventos/entrevistas/zz-ent1/index.html', 'http://localhost/');
  w.document.querySelector('[data-carregar]').click();
  const fr = w.document.querySelector('iframe');
  ok(fr && fr.src === 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ' && fr.getAttribute('sandbox').includes('allow-scripts') && fr.title.includes('TESTE zz-ent1') && !w.document.querySelector('[data-carregar]'), 'clique carrega o vídeo num iframe com sandbox e título; o botão some');
} finally {
  for (const f of arquivos) rmSync(f, { force: true });
  if (existsSync('dist')) rmSync('dist', { recursive: true });
  rmSync('.astro', { recursive: true, force: true });
}
if (falhas) { console.error(`\n${falhas} verificação(ões) falharam.`); process.exit(1); }
console.log('\nOK: seções conferidas.');
