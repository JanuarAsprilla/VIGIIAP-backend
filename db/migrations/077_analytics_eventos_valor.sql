-- Cifra opcional de un evento de analítica. La usa «permanencia» (segundos activos en una página);
-- el resto de eventos la deja en NULL. Sin datos personales: cuelga de la sesión anónima.
ALTER TABLE analytics_eventos
  ADD COLUMN IF NOT EXISTS valor INTEGER CHECK (valor IS NULL OR valor BETWEEN 0 AND 86400);
