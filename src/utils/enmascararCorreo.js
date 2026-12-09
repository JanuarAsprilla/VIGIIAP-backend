/** Oculta la parte local del correo para los registros: j***@dominio.co. */
export function enmascararCorreo(correo) {
  if (typeof correo !== 'string' || !correo.includes('@')) return '[correo oculto]';
  const arroba = correo.lastIndexOf('@');
  return `${correo.slice(0, 1)}***${correo.slice(arroba)}`;
}
