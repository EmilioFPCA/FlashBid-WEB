/**
 * Calcula el incremento mínimo dinámico (1 % del precio inicial)
 * redondeado según la escala del artículo, con suelo mínimo de 0,10 €.
 */
export function calculateMinIncrement(startingPrice) {
  const raw = startingPrice * 0.01;

  if (raw < 1) {
    const rounded = Math.round(raw * 10) / 10;
    return Math.max(0.1, Number(rounded.toFixed(2)));
  }

  if (raw < 10) {
    return Math.round(raw);
  }

  return Math.round(raw / 10) * 10;
}

const eurFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount) {
  return eurFormatter.format(amount);
}

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}
