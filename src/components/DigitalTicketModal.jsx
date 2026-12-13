import React, { useMemo } from 'react';
import { LOCATION_NAME } from '../data/mockData';
import { buildQrMatrix, formatDateLong, isPriorityTicket } from '../utils/queueHelpers';
import { IconCheck, IconPin, IconPrinter } from './Icons';

export function QrSvg({ value, size = 104 }) {
  const matrix = useMemo(() => buildQrMatrix(value || 'SGAF'), [value]);
  const cells = matrix.length;
  const cellSize = size / cells;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Código digital da senha ${value}`}
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize}
              height={cellSize}
              fill="#18364F"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function StatusBadge({ status }) {
  if (status === 'Em Espera') {
    return <span className="badge badge-waiting">Em Espera</span>;
  }
  if (status === 'Em Atendimento') {
    return <span className="badge badge-serving">Em Atendimento</span>;
  }
  if (status === 'Concluído') {
    return <span className="badge badge-done">Concluído</span>;
  }
  return <span className="badge badge-absent">{status}</span>;
}

export function DigitalTicketCard({ ticket, position, estimatedWait, onCopyCode }) {
  if (!ticket) return null;
  const priorityFlag = isPriorityTicket(ticket.priority);

  return (
    <div className="ticket-confirmation-box">
      <div className="ticket-confirmation-top">
        <div>
          <div
            style={{
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#C9D5DE',
              marginBottom: 4,
            }}
          >
            Senha Digital Emitida
          </div>
          <div className="ticket-code-hero tabular-nums">{ticket.code}</div>
          <div style={{ fontSize: 13, color: '#EAF1F6', marginTop: 4 }}>
            {ticket.serviceName} • {priorityFlag ? 'Atendimento Prioritário' : 'Atendimento Normal'}
          </div>
        </div>

        <div className="ticket-status-col">
          <span
            className="badge"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#18364F',
              marginBottom: 6,
            }}
          >
            <IconCheck size={13} />
            {ticket.status}
          </span>
          <div style={{ fontSize: 12, color: '#D3E0EA' }}>
            <IconPin size={12} /> {LOCATION_NAME}
          </div>
        </div>
      </div>

      <div className="ticket-confirmation-body">
        <div className="ticket-meta-grid">
          <div className="ticket-meta-item">
            <span>Utente</span>
            <strong>{ticket.citizenName}</strong>
          </div>
          <div className="ticket-meta-item">
            <span>Contacto</span>
            <strong className="tabular-nums">{ticket.phone || '—'}</strong>
          </div>
          <div className="ticket-meta-item">
            <span>Data e Horário</span>
            <strong className="tabular-nums">
              {formatDateLong(ticket.dateISO)} • {ticket.slot}
            </strong>
          </div>
          <div className="ticket-meta-item">
            <span>Documento de Referência</span>
            <strong>{ticket.referenceDoc || '—'}</strong>
          </div>
          <div className="ticket-meta-item">
            <span>Posição Estimada na Fila</span>
            <strong className="tabular-nums">
              {ticket.status === 'Em Espera' && position
                ? `${position}º na fila (~${estimatedWait} min)`
                : ticket.counter
                  ? `Chamado no ${ticket.counter}`
                  : ticket.status}
            </strong>
          </div>
          <div className="ticket-meta-item">
            <span>Origem</span>
            <strong>{ticket.origin || 'Portal Online'}</strong>
          </div>
        </div>

        <div className="qr-box">
          <QrSvg value={`${ticket.code}|${ticket.dateISO}|${LOCATION_NAME}`} size={108} />
          <small className="tabular-nums">{ticket.code}</small>
        </div>
      </div>

      <div
        style={{
          padding: '12px 24px',
          backgroundColor: '#F4F7F9',
          borderTop: '1px solid #C9D5DE',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: 12, color: '#5E6B75' }}>
          Apresente este código na receção ou acompanhe a chamada no Monitor da Sala de Espera.
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          {onCopyCode && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onCopyCode(ticket.code)}
            >
              Copiar Código
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => window.print()}
          >
            <IconPrinter size={14} />
            Imprimir
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DigitalTicketModal({
  ticket,
  position,
  estimatedWait,
  onClose,
  onCopyCode,
}) {
  if (!ticket) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #C9D5DE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <strong style={{ color: '#18364F', fontSize: 15 }}>
            Detalhes da Senha Digital — {ticket.code}
          </strong>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Fechar
          </button>
        </div>
        <div style={{ padding: 18 }}>
          <DigitalTicketCard
            ticket={ticket}
            position={position}
            estimatedWait={estimatedWait}
            onCopyCode={onCopyCode}
          />
        </div>
      </div>
    </div>
  );
}
