export function paginateItems<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const safePageSize = Math.max(1, pageSize);
  const pageCount = Math.max(1, Math.ceil(items.length / safePageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * safePageSize;
  return items.slice(start, start + safePageSize);
}
