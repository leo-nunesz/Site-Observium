/** Remove acentos e gera um trecho de URL amigável. */
export function slugify(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** O campo "reference" do Pages CMS guarda o caminho do arquivo; aqui extraímos só o id. */
export function idDeReferencia(valor?: string | null): string | undefined {
  if (!valor) return undefined;
  const base = valor.split('/').pop() ?? valor;
  return base.replace(/\.(md|mdx|json|ya?ml)$/i, '');
}

export function formatarData(d?: Date | string | null): string {
  if (!d) return '';
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Lattes: guardamos só o ID de 16 números; a URL é montada aqui, sem tokens de captcha. */
export function urlLattes(id?: string | null): string | undefined {
  return id ? `http://lattes.cnpq.br/${id}` : undefined;
}

/** dd/mm/aaaa (UTC), para tabelas. */
export function formatarDataCurta(d?: Date | string | null): string {
  if (!d) return '';
  return new Date(d).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}
