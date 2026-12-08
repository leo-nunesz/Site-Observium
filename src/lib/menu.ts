/**
 * MENU PRINCIPAL (fonte única). Cada página nova entra aqui.
 * `pronto: true` esconde o item do menu até a página existir (evita link quebrado).
 * Ao concluir uma página, troque para `pronto: true`.
 */
export interface ItemMenu {
  nome: string;
  href: string;
  pronto: boolean;
  descricao?: string;
  filhos?: ItemMenu[];
}

export const MENU: ItemMenu[] = [
  { nome: 'O Observium', href: '/o-observium', pronto: true, descricao: 'Quem somos, equipe, linhas de pesquisa e corpo editorial.', filhos: [
    { nome: 'Quem somos', href: '/o-observium/quem-somos', pronto: true, descricao: 'A missão e a história do Observium.' },
    { nome: 'Equipe', href: '/o-observium/equipe', pronto: true, descricao: 'As pessoas que fazem o Observium.' },
    { nome: 'Linhas de pesquisa', href: '/o-observium/linhas-de-pesquisa', pronto: true, descricao: 'Os temas de pesquisa que orientam o trabalho do observatório.' },
    { nome: 'Corpo editorial', href: '/o-observium/corpo-editorial', pronto: true, descricao: 'Quem coordena e revisa o conteúdo publicado.' },
  ] },
  { nome: 'Conteúdo', href: '/conteudo', pronto: true, descricao: 'Boletins, alertas terapêuticos, recomendações bibliográficas e artigos.', filhos: [
    { nome: 'Boletim Observium', href: '/conteudo/boletim', pronto: true, descricao: 'Edições do boletim, com PDF para leitura e download.' },
    { nome: 'Alertas terapêuticos', href: '/conteudo/alertas', pronto: true, descricao: 'Comunicados de autoridades regulatórias sobre medicamentos, com filtros por ano, país, autoridade e medicamento.' },
    { nome: 'Recomendações bibliográficas', href: '/conteudo/recomendacoes', pronto: true, descricao: 'Leituras recomendadas pela equipe.' },
    { nome: 'Artigos e matérias', href: '/conteudo/artigos', pronto: true, descricao: 'Textos de divulgação científica e matérias do boletim.' },
  ] },
  { nome: 'Publicações', href: '/publicacoes', pronto: true, descricao: 'A produção científica e técnica da equipe.', filhos: [
    { nome: 'Artigos científicos da equipe', href: '/publicacoes/artigos-cientificos', pronto: true, descricao: 'Artigos publicados em periódicos, com busca por autor e título.' },
    { nome: 'Produção técnica da equipe', href: '/publicacoes/producao-tecnica', pronto: true, descricao: 'Manuais, guias, materiais didáticos e outras produções técnicas.' },
  ] },
  { nome: 'Mídia e eventos', href: '/midia-e-eventos', pronto: true, descricao: 'Entrevistas, eventos e podcast.', filhos: [
    { nome: 'Entrevistas', href: '/midia-e-eventos/entrevistas', pronto: true, descricao: 'Entrevistas concedidas e realizadas pela equipe.' },
    { nome: 'Eventos', href: '/midia-e-eventos/eventos', pronto: true, descricao: 'Próximos eventos e eventos anteriores.' },
    { nome: 'Podcast', href: '/midia-e-eventos/podcast', pronto: true, descricao: 'Episódios em áudio.' },
  ] },
  { nome: 'Contato', href: '/contato', pronto: true },
];

/** Só o que já existe de verdade. */
export function menuPublico(menu: ItemMenu[] = MENU): ItemMenu[] {
  return menu.filter((i) => i.pronto).map((i) => ({ ...i, filhos: i.filhos?.filter((f) => f.pronto) }));
}

export function secaoAtual(caminho: string): string {
  return MENU.find((i) => caminho === i.href || caminho.startsWith(i.href + '/'))?.href ?? '';
}
