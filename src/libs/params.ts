/** Página da listagem: inteiro ≥ 1, sem zero à esquerda. `undefined` é a página 1. */
export function parsePage(
  value: string | string[] | undefined,
): number | null {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;

  const page = Number(value);
  return Number.isSafeInteger(page) ? page : null;
}

/** Id de post na URL: inteiro positivo, sem zero à esquerda. */
export function parsePostId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export function postsPageHref(page: number): string {
  return page <= 1 ? "/" : `/?page=${page}`;
}
