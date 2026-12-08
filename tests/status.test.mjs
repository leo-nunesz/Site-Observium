import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ehPublico } from '../src/lib/status.ts';

const agora = new Date('2026-11-24T12:00:00Z');

test('rascunho e qualquer valor desconhecido (inclusive os antigos "em_revisao" e "aprovado") não são públicos', () => {
  for (const status of ['rascunho', 'em_revisao', 'aprovado']) {
    assert.equal(ehPublico({ status, data_publicacao: '2026-01-01' }, { agora }), false);
  }
});
test('publicado com data passada é público', () => {
  assert.equal(ehPublico({ status: 'publicado', data_publicacao: '2026-11-01' }, { agora }), true);
});
test('publicado com data futura (agendado) ainda não é público', () => {
  assert.equal(ehPublico({ status: 'publicado', data_publicacao: '2026-12-01' }, { agora }), false);
});
test('status ausente ou inválido nunca é público', () => {
  assert.equal(ehPublico({}, { agora }), false);
  assert.equal(ehPublico({ status: 'Publicado ' }, { agora }), false);
});
test('data inválida nunca é pública', () => {
  assert.equal(ehPublico({ status: 'publicado', data_publicacao: 'ontem' }, { agora }), false);
});
test('modo preview mostra tudo', () => {
  assert.equal(ehPublico({ status: 'rascunho' }, { preview: true }), true);
});
