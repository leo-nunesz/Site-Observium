import { test } from 'node:test';
import assert from 'node:assert/strict';
import { organizar, agruparPorAno, vizinhas, ordenarEdicoes } from '../src/lib/boletins.ts';

const B = (id, data, tipo = 'regular') => ({ id, data: { titulo: id, tipo, data_publicacao: data } });
const lista = [B('r2025', '2025-03-01'), B('esp2020', '2020-05-01', 'especial'), B('r2026', '2026-02-01'), B('r2024', '2024-01-10'), B('esp2026', '2026-06-01', 'especial')];

test('edição atual é a REGULAR mais recente, mesmo havendo especial mais nova', () => assert.equal(organizar(lista).atual.id, 'r2026'));
test('anteriores só têm regulares, sem a atual', () => assert.deepEqual(organizar(lista).anteriores.map((b) => b.id), ['r2025', 'r2024']));
test('especiais ficam separados', () => assert.deepEqual(organizar(lista).especiais.map((b) => b.id), ['esp2026', 'esp2020']));
test('sem regulares, a atual é a especial mais recente e não se repete', () => {
  const o = organizar([B('e1', '2020-01-01', 'especial'), B('e2', '2021-01-01', 'especial')]);
  assert.equal(o.atual.id, 'e2'); assert.deepEqual(o.especiais.map((b) => b.id), ['e1']);
});
test('lista vazia não quebra', () => { const o = organizar([]); assert.equal(o.atual, undefined); assert.deepEqual(o.anteriores, []); });
test('agrupa por ano, do mais novo ao mais antigo', () => assert.deepEqual(agruparPorAno(organizar(lista).anteriores).map((g) => g.ano), [2025, 2024]));
test('vizinhas: anterior é mais antiga, próxima é mais nova', () => {
  const todas = ordenarEdicoes(lista);
  assert.equal(vizinhas(todas, 'r2025').anterior.id, 'r2024');
  assert.equal(vizinhas(todas, 'r2025').proxima.id, 'r2026');
  assert.equal(vizinhas(todas, todas[0].id).proxima, undefined);
  assert.equal(vizinhas(todas, todas.at(-1).id).anterior, undefined);
});
test('ordenar não altera a lista original', () => { const c = [...lista]; ordenarEdicoes(lista); assert.deepEqual(lista, c); });
