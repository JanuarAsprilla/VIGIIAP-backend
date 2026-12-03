// Envía el aviso del vigilante por correo a VIGILANTE_CORREOS si está definido y, si no, a los super administradores activos.
// Lo ejecuta vigilante.sh dentro del contenedor del backend: usa su SMTP ya configurado, sin guardar claves ni direcciones aquí.
import { query } from '/app/src/config/database.js';
import { enviarDirecto } from '/app/src/utils/mailer.js';

const asunto = process.env.VIGILANTE_ASUNTO ?? 'Aviso del vigilante';
const texto = process.env.VIGILANTE_TEXTO ?? '';
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapar = (valor) => valor.replace(/[&<>"']/g, (c) => ESCAPES[c]);

const { rows } = await query("SELECT email FROM usuarios WHERE rol = 'super_admin' AND activo = true");
const extra = (process.env.VIGILANTE_CORREOS ?? '').split(',').map((c) => c.trim()).filter(Boolean);
// Con VIGILANTE_CORREOS definido (solo en el servidor) los avisos van únicamente ahí; si no, a los super administradores.
const destinos = extra.length > 0 ? [...new Set(extra)] : [...new Set(rows.map((r) => r.email))];

if (destinos.length === 0) {
  console.error('sin destinatarios');
  process.exit(3);
}

try {
  await enviarDirecto({ to: destinos.join(', '), subject: asunto, html: `<p>${escapar(texto).replace(/\n/g, '<br>')}</p>` });
  process.exit(0);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
