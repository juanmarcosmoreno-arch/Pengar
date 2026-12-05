import { describe, expect, it } from 'vitest';
import { buildIndex, trackSeries } from '../stats';
import { emptyData } from '../template';
import type { Data, Movement } from '../types';

let n = 0;
const mov = (rubroId: string, date: string, amount: number): Movement => ({ id: `m${n++}`, rubroId, date, amount, kind: 'gasto', origin: 'manual', createdAt: 0 });

describe('una categoría o un rubro en el tiempo', () => {
  const d: Data = {
    ...emptyData(),
    categories: [{ id: 'a', name: 'Alimentación', kind: 'gasto', icon: 'm:super', color: '#000', budget: { type: 'none' }, order: 0 }],
    rubros: [{ id: 'feria', name: 'Feria', categoryId: 'a', keywords: [] }, { id: 'super', name: 'Súper', categoryId: 'a', keywords: [] }],
    movements: [mov('feria', '2026-09-05', 1000), mov('super', '2026-09-10', 4000), mov('feria', '2026-10-05', 1500), mov('feria', '2026-11-05', 3000)],
  };
  const ix = buildIndex(d);
  it('el rubro, mes a mes, con promedio, más alto, más bajo y el último contra los anteriores', () => {
    const s = trackSeries(d, ix, { from: '2026-09', to: '2026-11' }, { type: 'rubro', id: 'feria' });
    expect(s.rows.map((r) => r.value)).toEqual([1000, 1500, 3000]);
    expect(s.average).toBeCloseTo(1833.33, 1);
    expect(s.high?.month).toBe('2026-11');
    expect(s.low?.month).toBe('2026-09');
    expect(s.change).toBeCloseTo(1.4, 5);
  });
  it('la categoría junta sus rubros', () => {
    expect(trackSeries(d, ix, { from: '2026-09', to: '2026-11' }, { type: 'category', id: 'a' }).rows[0].value).toBe(5000);
  });
});
