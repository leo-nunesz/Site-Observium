import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MENU, menuPublico, secaoAtual } from '../src/lib/menu.ts';

test('o menu público nunca mostra item sem página pronta', () => {
  const pub = menuPublico();
  for (const i of pub) {
    assert.equal(i.pronto, true);
    for (const f of i.filhos ?? []) assert.equal(f.pronto, true);
  }
});
test('seção sem página pronta some do menu, mesmo tendo filhos prontos (menu de exemplo)', () => {
  const exemplo = [
    { nome: 'A', href: '/a', pronto: false, filhos: [{ nome: 'A1', href: '/a/1', pronto: true }] },
    { nome: 'B', href: '/b', pronto: true, filhos: [{ nome: 'B1', href: '/b/1', pronto: true }, { nome: 'B2', href: '/b/2', pronto: false }] },
  ];
  const r = menuPublico(exemplo);
  assert.deepEqual(r.map((i) => i.nome), ['B']);
  assert.deepEqual(r[0].filhos.map((f) => f.nome), ['B1']);
});
test('o menu real tem as 5 seções do planejamento', () => {
  assert.deepEqual(menuPublico().map((i) => i.nome), ['O Observium', 'Conteúdo', 'Publicações', 'Mídia e eventos', 'Contato']);
});
test('seção atual é reconhecida pelo caminho', () => {
  assert.equal(secaoAtual('/conteudo/alertas/algum'), '/conteudo');
  assert.equal(secaoAtual('/'), '');
});
test('todo href do menu é único', () => {
  const todos = MENU.flatMap((i) => [i.href, ...(i.filhos ?? []).map((f) => f.href)]);
  assert.equal(new Set(todos).size, todos.length);
});
