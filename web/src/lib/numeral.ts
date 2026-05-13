// Formal Chinese numerals (大写) used in archives and ceremonial documents.
// Index 0..n maps to 壹 贰 叁 肆 伍 陆 柒 捌 玖 拾 拾壹 拾贰 ...

const ONES = ["零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];
const TEN = "拾";

export function chineseNumeral(n: number): string {
  if (n <= 0) return ONES[0];
  if (n < 10) return ONES[n];
  if (n === 10) return TEN;
  if (n < 20) return TEN + ONES[n - 10];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    return ONES[t] + TEN + (o === 0 ? "" : ONES[o]);
  }
  // For homelab scale we never exceed 99.
  return n.toString();
}
