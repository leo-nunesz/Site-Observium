import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizarDoi, urlDoi, textoBusca, corresponde, agruparPorAnoDesc } from '../src/lib/publicacoes.ts';
import { embedSeguro } from '../src/lib/embed.ts';
import { dividirEventos } from '../src/lib/eventos.ts';
import { agruparResultados } from '../src/lib/busca.ts';

test('DOI: aceita código, "doi:" e URL', () => {
  for (const v of ['10.1000/xyz', 'doi:10.1000/xyz', ' https://doi.org/10.1000/xyz ', 'http://dx.doi.org/10.1000/xyz']) assert.equal(normalizarDoi(v), '10.1000/xyz');
  assert.equal(normalizarDoi(''), undefined); assert.equal(normalizarDoi(null), undefined);
  assert.equal(urlDoi('doi:10.1000/a b'), 'https://doi.org/10.1000/a%20b');
});
test('busca: todas as palavras, sem acento, em título/autor/periódico/ano', () => {
  const t = textoBusca({ titulo: 'Vigilância de medicamentos', autores: ['Lima-Dellamora, EC', 'Azeredo, TB'], periodico: 'Cadernos de Saúde Pública', ano: 2014, doi: 'https://doi.org/10.1/x' });
  assert.ok(corresponde(t, 'VIGILANCIA'));
  assert.ok(corresponde(t, 'azeredo 2014'));
  assert.ok(corresponde(t, 'cadernos saude'));
  assert.ok(!corresponde(t, 'azeredo 2015'));
  assert.ok(corresponde(t, '   '));
});
test('agrupa por ano decrescente e põe "sem ano" no fim', () => {
  assert.deepEqual(agruparPorAnoDesc([{ ano: 2020 }, { ano: null }, { ano: 2024 }, { ano: 2020 }]).map((g) => [g.ano, g.itens.length]), [[2024, 1], [2020, 2], [null, 1]]);
});
test('embed: converte links comuns do YouTube para o endereço sem cookies', () => {
  const id = 'dQw4w9WgXcQ';
  for (const u of [`https://www.youtube.com/watch?v=${id}`, `https://youtu.be/${id}`, `https://m.youtube.com/watch?v=${id}&t=10`, `https://www.youtube.com/embed/${id}`, `https://www.youtube-nocookie.com/embed/${id}`])
    assert.equal(embedSeguro(u)?.src, `https://www.youtube-nocookie.com/embed/${id}`);
});
test('embed: Spotify e Vimeo', () => {
  assert.equal(embedSeguro('https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk?si=abc')?.src, 'https://open.spotify.com/embed/episode/4rOoJ6Egrf8K2IrywzwOMk');
  assert.equal(embedSeguro('https://vimeo.com/123456789')?.src, 'https://player.vimeo.com/video/123456789');
});
test('embed: recusa http, provedor desconhecido, ID inválido e tentativa de injeção', () => {
  for (const u of ['http://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://evil.example/embed/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=curto',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ"onload="x', 'javascript:alert(1)', 'https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ', '', 'nao e url'])
    assert.equal(embedSeguro(u), null, u);
  assert.equal(embedSeguro(null), null);
});
test('o endereço final nunca repete o texto digitado', () => {
  const r = embedSeguro('https://www.youtube.com/watch?v=dQw4w9WgXcQ&autoplay=1&x=<script>');
  assert.equal(r.src, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
});
test('eventos: hoje conta como próximo; ordens corretas', () => {
  const E = (d) => ({ data: { data: d } });
  const r = dividirEventos([E('2026-11-20'), E('2026-12-01'), E('2026-11-25'), E('2026-10-01')], new Date('2026-11-25T15:00:00Z'));
  assert.deepEqual(r.proximos.map((e) => e.data.data), ['2026-11-25', '2026-12-01']);
  assert.deepEqual(r.passados.map((e) => e.data.data), ['2026-11-20', '2026-10-01']);
});
test('resultados da busca agrupados por tipo, em ordem fixa', () => {
  const R = (tipo) => ({ url: '/', titulo: tipo, excerpt: '', tipo });
  const g = agruparResultados([R('Podcast'), R('Alerta'), R(undefined), R('Artigo'), R('Alerta'), R('Zebra')]);
  assert.deepEqual(g.map((x) => x.tipo), ['Alerta', 'Artigo', 'Podcast', 'Outros', 'Zebra']);
  assert.equal(g[0].itens.length, 2);
});
