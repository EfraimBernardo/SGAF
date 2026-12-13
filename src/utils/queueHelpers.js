import { SERVICES } from '../data/mockData';

export function formatClockTime(date) {
  return date.toLocaleTimeString('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatShortTime(date) {
  return date.toLocaleTimeString('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateLong(dateISO) {
  if (!dateISO) return '—';
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekday = dt.toLocaleDateString('pt-PT', { weekday: 'long' });
  const dayMonth = dt.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' });
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${capitalized}, ${dayMonth}`;
}

export function isPriorityTicket(priorityText) {
  return String(priorityText || '').toLowerCase().includes('priorit');
}

export function generateNextTicketCode(tickets, serviceId, isPriority) {
  const prefix = isPriority
    ? 'PR'
    : SERVICES.find((s) => s.id === serviceId)?.prefix || 'SG';

  const maxNum = tickets.reduce((acc, item) => {
    if (!item.code.startsWith(`${prefix}-`)) return acc;
    const num = parseInt(item.code.split('-')[1], 10);
    return Number.isNaN(num) ? acc : Math.max(acc, num);
  }, prefix === 'PR' ? 21 : prefix === 'BI' ? 45 : prefix === 'RN' ? 12 : prefix === 'CR' ? 8 : 14);

  const nextNum = String(maxNum + 1).padStart(3, '0');
  return `${prefix}-${nextNum}`;
}

export function getWaitingQueueOrdered(tickets) {
  const waiting = tickets.filter((t) => t.status === 'Em Espera');
  // Prioritários têm precedência preservando ordem de chegada dentro do grupo
  return [...waiting].sort((a, b) => {
    const aPrio = isPriorityTicket(a.priority) ? 0 : 1;
    const bPrio = isPriorityTicket(b.priority) ? 0 : 1;
    if (aPrio !== bPrio) return aPrio - bPrio;
    return a.arrivalTime.localeCompare(b.arrivalTime);
  });
}

export function getTicketQueuePosition(tickets, ticketCode) {
  const ordered = getWaitingQueueOrdered(tickets);
  const index = ordered.findIndex(
    (t) => t.code.toUpperCase() === String(ticketCode || '').trim().toUpperCase()
  );
  return index === -1 ? null : index + 1;
}

export function estimateWaitMinutes(position, serviceId) {
  if (!position) return 0;
  const service = SERVICES.find((s) => s.id === serviceId);
  const perTicket = service ? Math.max(4, Math.round(service.avgDurationMin * 0.65)) : 8;
  return position * perTicket;
}

/**
 * Gera uma matriz 13x13 determinística para representação visual de QR Code institucional em SVG.
 */
export function buildQrMatrix(seedText) {
  const size = 13;
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const matrix = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (r0, c0) => {
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        const border = r === 0 || r === 4 || c === 0 || c === 4;
        const center = r === 2 && c === 2;
        matrix[r0 + r][c0 + c] = border || center;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 5);
  placeFinder(size - 5, 0);

  let state = Math.abs(hash) || 13579;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inFinder =
        (r < 6 && c < 6) ||
        (r < 6 && c >= size - 6) ||
        (r >= size - 6 && c < 6);
      if (inFinder) continue;
      state = (state * 1664525 + 1013904223) % 4294967296;
      matrix[r][c] = state % 2 === 0;
    }
  }

  return matrix;
}
