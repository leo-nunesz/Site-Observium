/** Separa eventos futuros (do mais próximo ao mais distante) dos passados (do mais recente ao mais antigo). O dia de hoje conta como futuro. */
export function dividirEventos<T extends { data: { data?: Date | string | null } }>(lista: T[], agora: Date = new Date()) {
  const inicioHoje = Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), agora.getUTCDate());
  const t = (e: T) => (e.data.data ? new Date(e.data.data).getTime() : 0);
  return {
    proximos: lista.filter((e) => t(e) >= inicioHoje).sort((a, b) => t(a) - t(b)),
    passados: lista.filter((e) => t(e) < inicioHoje).sort((a, b) => t(b) - t(a)),
  };
}
