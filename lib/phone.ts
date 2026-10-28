const nationalDigits = (input: string) => {
  const digits = input.replace(/\D/g, "");
  return digits.startsWith("1") ? digits.slice(1) : digits;
};

export function formatPhone(input: string) {
  const digits = nationalDigits(input).slice(0, 10);
  if (!digits) return "";
  const [area, exchange, line] = [
    digits.slice(0, 3),
    digits.slice(3, 6),
    digits.slice(6),
  ];
  return `(${area}${exchange ? `) ${exchange}` : ""}${line ? `-${line}` : ""}`;
}

export function toE164(input: string) {
  const national = nationalDigits(input);
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(national) ? `+1${national}` : null;
}
