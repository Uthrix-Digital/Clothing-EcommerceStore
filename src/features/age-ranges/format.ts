// "0 - 2 Years": an age range as one line of text (filter chips, product
// details, alt text)
export function ageRangeName(range: { label: string; unit: string }) {
  return [range.label, range.unit].filter(Boolean).join(' ');
}
