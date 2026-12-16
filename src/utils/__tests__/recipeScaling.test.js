import {
  clampServings,
  scaleAmount,
  formatAmount,
  scaleInstructionText
} from '../recipeScaling';

describe('recipeScaling utilities', () => {
  test('clampServings enforces range 1..50 with fallback', () => {
    expect(clampServings(0)).toBe(1);
    expect(clampServings(-5)).toBe(1);
    expect(clampServings(75)).toBe(50);
    expect(clampServings('3')).toBe(3);
    expect(clampServings('invalid', 4)).toBe(4);
  });

  test('scaleAmount scales quantities cleanly for 2, 3, and 6 persons', () => {
    expect(scaleAmount(2, 4, 2)).toBe(1);
    expect(scaleAmount(2, 4, 3)).toBe(1.5);
    expect(scaleAmount(250, 3, 2)).toBe(166.67);
    expect(scaleAmount(250, 3, 6)).toBe(500);
  });

  test('formatAmount removes unnecessary trailing zeroes', () => {
    expect(formatAmount(2)).toBe('2');
    expect(formatAmount(1.5)).toBe('1.5');
    expect(formatAmount(0.25)).toBe('0.25');
  });

  test('scaleInstructionText scales ingredient units while preserving cooking times and temperatures', () => {
    const step = 'Combine 1 cup Quinoa and 2 cups water, simmer for 15 minutes at 165°F.';
    const scaledForThree = scaleInstructionText(step, 2, 3);
    expect(scaledForThree).toBe('Combine 1.5 cup Quinoa and 3 cups water, simmer for 15 minutes at 165°F.');
  });
});
