// Rule order is the display order for tags from either curator.
const rules = [
  ['trading', ['trade', 'trades', 'trade confirmations']],
  ['finance', ['trades', 'trade', 'transaction', 'transactions', 'currency']],
  ['settlements', ['settlement']],
  ['transactions', ['transaction']],
  ['inventory', ['stock levels', 'sku']],
  ['operations', ['warehouse', 'reorder threshold']],
  ['warehouse', []],
  ['HR', ['employee', 'employees']],
  ['PII', ['customer id', 'employee name']],
  ['employees', ['employee']],
  ['daily', []],
  ['weekly', []],
];

export const allowedTags = Object.freeze(rules.map(([tag]) => tag));

export function tagsFromDescription(description) {
  const words = ' ' + description.toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
  return rules.filter(([tag, signals]) =>
    [tag, ...signals].some(signal => words.includes(' ' + signal.toLowerCase() + ' '))
  ).map(([tag]) => tag);
}

// A single provider label maps to one canonical tag. Text classification
// signals above may imply several tags (for example trades imply finance).
const aliases = new Map([
  ['trade', 'trading'], ['trades', 'trading'], ['trade confirmations', 'trading'],
  ['settlement', 'settlements'], ['transaction', 'transactions'], ['employee', 'employees'],
]);

export function normalizeTags(labels) {
  const selected = new Set(labels.map(label => {
    const key = label.trim().toLowerCase();
    return (aliases.get(key) ?? key).toLowerCase();
  }));
  return allowedTags.filter(tag => selected.has(tag.toLowerCase()));
}
