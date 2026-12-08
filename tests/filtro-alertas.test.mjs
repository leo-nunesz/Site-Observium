import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtrar, ordenar, paginar, normalizar, lerParametros, paraParametros } from '../src/lib/filtro-alertas.ts';

const L = (o) => ({ ano: 2026, pais: 'Brasil', autoridade: 'Anvisa', med: ['dipirona'], titulo: 'alerta', ts: 1, ...o });
const base = [
  L({ ano: 2026, pais: 'Canadá', autoridade: 'Health Canada', med: ['fumarato de dimetila'], titulo: 'fumarato', ts: 30 }),
  L({ ano: 2025, pais: 'Estados Unidos', autoridade: 'FDA', med: ['carbidopa/levodopa'], titulo: 'carbidopa', ts: 20 }),
  L({ ano: 2025, pais: 'Espanha', autoridade: 'AEMPS', med: ['acido tranexamico'], titulo: 'tranexamico', ts: 10 }),
];

test('normalizar remove acentos e caixa', () => assert.equal(normalizar('  Ácido TRANEXÂMICO '), 'acido tranexamico'));
test('filtra por ano', () => assert.equal(filtrar(base, { ano: '2025' }).length, 2));
test('filtra por país e autoridade (E lógico)', () => assert.equal(filtrar(base, { pais: 'Espanha', autoridade: 'AEMPS' }).length, 1));
test('país e autoridade que não combinam dão zero', () => assert.equal(filtrar(base, { pais: 'Espanha', autoridade: 'FDA' }).length, 0));
test('busca de medicamento ignora acento e caixa', () => assert.equal(filtrar(base, { medicamento: 'ÁCIDO' }).length, 1));
test('busca parcial funciona', () => assert.equal(filtrar(base, { medicamento: 'levo' }).length, 1));
test('sem filtros devolve tudo', () => assert.equal(filtrar(base, {}).length, 3));
test('ordena por mais recentes', () => assert.deepEqual(ordenar(base, 'recentes').map((l) => l.ts), [30, 20, 10]));
test('ordena por medicamento A-Z', () => assert.equal(ordenar(base, 'medicamento')[0].med[0], 'acido tranexamico'));
test('ordenar não altera o original', () => { const c = [...base]; ordenar(base, 'medicamento'); assert.deepEqual(base, c); });
test('paginação divide e limita a página', () => {
  const muitos = Array.from({ length: 45 }, (_, i) => i);
  assert.equal(paginar(muitos, 1).itens.length, 20);
  assert.equal(paginar(muitos, 3).itens.length, 5);
  assert.equal(paginar(muitos, 99).pagina, 3);
  assert.equal(paginar(muitos, -4).pagina, 1);
  assert.equal(paginar([], 1).totalPaginas, 1);
});
test('parâmetros de URL: ida e volta', () => {
  const f = { ano: '2025', pais: 'Canadá', autoridade: '', medicamento: 'ácido', ordem: 'medicamento', pagina: 2 };
  const url = paraParametros(f, '2026');
  assert.deepEqual(lerParametros(new URLSearchParams(url), '2026'), f);
});
test('ano padrão não vai para a URL, e "todos os anos" sim', () => {
  assert.equal(paraParametros({ ano: '2026', ordem: 'recentes', pagina: 1 }, '2026'), '');
  assert.equal(paraParametros({ ano: '', ordem: 'recentes', pagina: 1 }, '2026'), 'ano=');
  assert.equal(lerParametros(new URLSearchParams('ano='), '2026').ano, '');
  assert.equal(lerParametros(new URLSearchParams(''), '2026').ano, '2026');
});
