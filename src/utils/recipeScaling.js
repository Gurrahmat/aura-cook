const MIN_SERVINGS = 1;
const MAX_SERVINGS = 50;

/**
 * Clamp serving count to a valid positive integer between 1 and 50.
 */
export const clampServings = (value, fallback = 1) => {
  const parsed = typeof value === 'number' ? value : parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(MIN_SERVINGS, Math.min(MAX_SERVINGS, Math.round(parsed)));
};

/**
 * Scale an ingredient amount from baseServings to targetServings and format cleanly.
 */
export const scaleAmount = (amount, baseServings, targetServings) => {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return amount;
  if (!baseServings || baseServings <= 0) return amount;
  const scaled = amount * (targetServings / baseServings);
  const rounded = Math.round(scaled * 100) / 100;
  return Number(rounded.toFixed(2));
};

/**
 * Format a numeric quantity cleanly without trailing decimal zeros.
 */
export const formatAmount = (value) => {
  if (typeof value !== 'number' || Number.isNaN(value)) return String(value ?? '');
  return Number(value.toFixed(2)).toString();
};

const MEASUREMENT_REGEX = /(\d+(?:\.\d+)?)\s*(tsp|tbsp|cups?|kg|g|ml|oz|lb|cloves?|cans?|bunch(?:es)?|pieces?)\b/gi;

/**
 * Scale inline ingredient quantities inside step instruction text without altering times or temperatures.
 */
export const scaleInstructionText = (text, baseServings, targetServings) => {
  if (!text || !baseServings || targetServings === baseServings) return text;
  return text.replace(MEASUREMENT_REGEX, (match, numStr, unit) => {
    const numeric = parseFloat(numStr);
    if (Number.isNaN(numeric)) return match;
    const scaled = formatAmount(scaleAmount(numeric, baseServings, targetServings));
    const hasSpace = /^\d+(?:\.\d+)?\s+/.test(match);
    return `${scaled}${hasSpace ? ' ' : ''}${unit}`;
  });
};
