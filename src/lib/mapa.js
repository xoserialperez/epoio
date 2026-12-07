export function codigo(value) {
  const s = String(value ?? '').trim();
  return /^\d+$/.test(s) ? String(Number(s)) : '';
}
export function chave(distrito, seccion) {
  const d = codigo(distrito), s = codigo(seccion);
  return d && s && s !== '0' ? `${d}:${s}` : '';
}
