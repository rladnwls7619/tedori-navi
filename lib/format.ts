export function yen(value: number): string {
  return `${Math.round(value).toLocaleString("ja-JP")}円`;
}

/** 万円表記（小数第1位まで、不要な .0 は落とす） */
export function man(value: number, digits = 1): string {
  const v = value / 10_000;
  const rounded = Number(v.toFixed(digits));
  return `${rounded.toLocaleString("ja-JP")}万円`;
}

export function percent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function signedYen(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  return `${sign}${Math.abs(rounded).toLocaleString("ja-JP")}円`;
}

export function num(value: number): string {
  return Math.round(value).toLocaleString("ja-JP");
}
