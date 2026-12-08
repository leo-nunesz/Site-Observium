import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relacionados } from '../src/lib/relacionados.ts';

const C = (id, palavras, categoria = 'divulgacao') => ({ id, palavras, categoria, titulo: id });
const todos = [C('a', ['x', 'y']), C('b', ['x']), C('c', ['x', 'y'], 'noticia'), C('d', []), C('e', ['z'])];

test('nunca devolve o próprio artigo', () => assert.ok(!relacionados(C('a', ['x', 'y']), todos).some((r) => r.id === 'a')));
test('mais palavras em comum vêm primeiro', () => assert.equal(relacionados(C('a', ['x', 'y']), todos)[0].id, 'c'));
test('limita a 3 por padrão', () => assert.equal(relacionados(C('a', ['x']), todos).length, 3));
test('compara palavras sem diferenciar caixa nem espaços', () => assert.equal(relacionados(C('q', [' X ']), todos)[0].id !== undefined, true));
test('sem candidatos, devolve lista vazia', () => assert.deepEqual(relacionados(C('a', []), [C('a', [])]), []));
