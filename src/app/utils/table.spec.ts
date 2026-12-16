import { paginateItems } from './table';

describe('paginateItems', () => {
  it('returns only the requested page', () => {
    expect(paginateItems([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
  });

  it('clamps an out-of-range page and handles empty results', () => {
    expect(paginateItems([1, 2, 3], 8, 2)).toEqual([3]);
    expect(paginateItems([], 1, 25)).toEqual([]);
  });
});
