import { railIsShown, resolveRail } from '@/features/best-sellers/rail';

const p = (id: string) => ({ id });

describe('resolveRail', () => {
  it('puts hand-picked products first, then best sellers, then the top-up', () => {
    const rail = resolveRail({
      picked: [p('a'), p('b')],
      sold: [p('c'), p('a'), p('d')],
      topUp: [p('e'), p('c'), p('f')],
      autoFill: true,
      max: 10,
    });
    expect(rail.map((r) => `${r.id}:${r.source}`)).toEqual([
      'a:picked',
      'b:picked',
      'c:sold',
      'd:sold',
      'e:top-up',
      'f:top-up',
    ]);
  });

  it('stops at the maximum', () => {
    const rail = resolveRail({
      picked: [p('a')],
      sold: [p('b'), p('c')],
      topUp: [p('d')],
      autoFill: true,
      max: 2,
    });
    expect(rail.map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('shows only the picks when automatic fill is off', () => {
    const rail = resolveRail({
      picked: [p('a'), p('b'), p('c')],
      sold: [p('d')],
      topUp: [p('e')],
      autoFill: false,
      max: 10,
    });
    expect(rail.map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('is fully automatic with no picks', () => {
    const rail = resolveRail({
      picked: [],
      sold: [p('a')],
      topUp: [p('b'), p('c')],
      autoFill: true,
      max: 10,
    });
    expect(rail.map((r) => r.source)).toEqual(['sold', 'top-up', 'top-up']);
  });
});

describe('railIsShown', () => {
  it('needs at least three products', () => {
    expect(railIsShown(2)).toBe(false);
    expect(railIsShown(3)).toBe(true);
  });
});
