// Arabic agrees with the number in four ways, not two: one, dual, the 3-to-10
// plural and the 11-and-up singular. English needs singular and plural.
export function unit(count, forms) {
  const n = Math.abs(Number(count) || 0);
  const ar = n === 1 ? forms.one : n === 2 ? forms.two : n >= 3 && n <= 10 ? forms.few : forms.many;
  const en = n === 1 ? forms.enOne : forms.enMany;
  return forms.english ? en : ar;
}
