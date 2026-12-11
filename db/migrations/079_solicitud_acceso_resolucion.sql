-- 079: Resolución de solicitudes de acceso (aprobar / rechazar con motivo)
--
-- Hasta ahora una solicitud solo se "resolvía" cambiando el rol a mano; no quedaba
-- constancia de quién decidió, cuándo ni por qué se rechazó. Estas columnas guardan
-- esa decisión para mostrarla en la ficha del usuario y sacarlo de la bandeja de pendientes.

ALTER TABLE usuarios
  ADD COLUMN IF NOT EXISTS solicitud_decision text
    CHECK (solicitud_decision IN ('aprobada', 'rechazada')),
  ADD COLUMN IF NOT EXISTS solicitud_resuelta_en timestamptz,
  ADD COLUMN IF NOT EXISTS solicitud_resuelta_por uuid REFERENCES usuarios(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS solicitud_motivo_rechazo text;

COMMENT ON COLUMN usuarios.solicitud_decision IS
  'Decisión de un administrador sobre la solicitud de acceso. NULL = sin resolver.';
COMMENT ON COLUMN usuarios.solicitud_motivo_rechazo IS
  'Motivo que el administrador comunicó a la persona al rechazar su solicitud.';
