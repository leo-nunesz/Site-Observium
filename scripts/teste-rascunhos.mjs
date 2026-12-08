// TESTE DE PONTA A PONTA: nenhum conteúdo fora de "publicado" pode chegar ao site.
// Cria artigos temporários, faz o build de produção e procura marcadores no HTML gerado.
import { mkdirSync, writeFileSync, rmSync, readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

const pasta = 'src/content/artigos';
const casos = [
  ['zz-teste-rascunho', 'rascunho', '2026-01-01', 'SENTINELA-RASCUNHO'],
  ['zz-teste-agendado', 'publicado', '2099-01-01', 'SENTINELA-AGENDADO'],
  ['zz-teste-publicado', 'publicado', '2026-01-01', 'SENTINELA-PUBLICADO'],
];
const criados = [];
function varrer(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? varrer(p) : [p];
  });
}
let falhou = false;
try {
  mkdirSync(pasta, { recursive: true });
  for (const [nome, status, data, marca] of casos) {
    const arq = join(pasta, `${nome}.md`);
    writeFileSync(arq, `---\ntitulo: ${marca}\nstatus: ${status}\ndata_publicacao: ${data}\nresumo: Texto de teste automatizado.\n---\nCorpo ${marca}\n`);
    criados.push(arq);
  }
  if (existsSync('dist')) rmSync('dist', { recursive: true });
  execSync('npx astro build', { stdio: 'pipe', env: { ...process.env, PUBLIC_MODO_PREVIEW: '0' } });
  const html = varrer('dist').filter((p) => /\.(html|xml)$/.test(p)).map((p) => readFileSync(p, 'utf8')).join('\n');
  for (const [, status, data, marca] of casos) {
    const deveAparecer = status === 'publicado' && data < '2099';
    const apareceu = html.includes(marca);
    const ok = apareceu === deveAparecer;
    if (!ok) falhou = true;
    console.log(`${ok ? 'OK    ' : 'FALHOU'} ${marca} (${status}, ${data}): ${apareceu ? 'publicado no site' : 'ausente do site'}`);
  }
} finally {
  for (const arq of criados) rmSync(arq, { force: true });
  if (existsSync('dist')) rmSync('dist', { recursive: true });
}
if (falhou) { console.error('\nERRO: conteúdo não publicado vazou para o site.'); process.exit(1); }
console.log('\nOK: somente conteúdo publicado e com data chegada aparece no site.');
