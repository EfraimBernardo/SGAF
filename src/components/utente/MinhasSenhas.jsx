import React, { useMemo, useState } from 'react';
import { LOCATION_NAME } from '../../data/mockData';
import {
  estimateWaitMinutes,
  formatDateLong,
  getTicketQueuePosition,
  isPriorityTicket,
} from '../../utils/queueHelpers';
import { StatusBadge } from '../DigitalTicketModal';
import { IconCalendar, IconPin, IconTicket } from '../Icons';

const FILTER_OPTIONS = ['Todas', 'Ativas', 'Concluído', 'Cancelada'];

export default function MinhasSenhas({
  tickets,
  onSelectTicket,
  onCancelTicket,
  onGoToBooking,
}) {
  const [filter, setFilter] = useState('Todas');

  const userTickets = useMemo(
    () => tickets.filter((t) => t.isUserTicket),
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    if (filter === 'Todas') return userTickets;
    if (filter === 'Ativas') {
      return userTickets.filter(
        (t) => t.status === 'Em Espera' || t.status === 'Em Atendimento'
      );
    }
    return userTickets.filter((t) => t.status === filter);
  }, [userTickets, filter]);

  return (
    <div className="card" style={{ padding: 24 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 18,
          paddingBottom: 16,
          borderBottom: '1px solid #C9D5DE',
        }}
      >
        <div>
          <h2
            style={{
              margin: '0 0 4px',
              fontSize: 19,
              fontFamily: 'var(--font-display)',
              color: '#18364F',
            }}
          >
            Minhas Senhas &amp; Agendamentos
          </h2>
          <p style={{ margin: 0, fontSize: 13.5, color: '#5E6B75' }}>
            Acompanhe o estado em tempo real das suas senhas na {LOCATION_NAME}.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={onGoToBooking}>
          <IconTicket size={15} />
          Novo Agendamento
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            className={`btn btn-sm ${filter === opt ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(opt)}
          >
            {opt}
          </button>
        ))}
      </div>

      {filteredTickets.length === 0 ? (
        <div
          style={{
            border: '1px dashed #C9D5DE',
            borderRadius: 8,
            padding: 32,
            textAlign: 'center',
            color: '#5E6B75',
          }}
        >
          Nenhuma senha encontrada neste filtro.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {filteredTickets.map((ticket) => {
            const pos = getTicketQueuePosition(tickets, ticket.code);
            const estWait = estimateWaitMinutes(pos, ticket.serviceId);
            const prio = isPriorityTicket(ticket.priority);

            return (
              <div
                key={ticket.id}
                className={`my-ticket-card ${ticket.status === 'Em Atendimento' ? 'serving' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div
                    className="tabular-nums"
                    style={{
                      backgroundColor: '#18364F',
                      color: '#FFFFFF',
                      borderRadius: 8,
                      padding: '10px 14px',
                      fontSize: 20,
                      fontWeight: 700,
                      minWidth: 96,
                      textAlign: 'center',
                    }}
                  >
                    {ticket.code}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15, color: '#18364F' }}>
                        {ticket.serviceName}
                      </strong>
                      <StatusBadge status={ticket.status} />
                      {prio && <span className="badge badge-priority">Prioritário</span>}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        marginTop: 6,
                        fontSize: 12.5,
                        color: '#5E6B75',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <IconPin size={13} />
                        {LOCATION_NAME}
                      </span>
                      <span
                        className="tabular-nums"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      >
                        <IconCalendar size={13} />
                        {formatDateLong(ticket.dateISO)} • {ticket.slot}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="my-ticket-actions">
                  {(ticket.status === 'Em Atendimento' || (ticket.status === 'Em Espera' && pos)) && (
                    <div className="my-ticket-status-note">
                      {ticket.status === 'Em Atendimento' && (
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#18364F' }}>
                          Dirija-se ao {ticket.counter}
                        </div>
                      )}
                      {ticket.status === 'Em Espera' && pos && (
                        <div className="tabular-nums" style={{ fontSize: 12.5, color: '#5E6B75' }}>
                          Posição: <strong style={{ color: '#18364F' }}>{pos}º</strong> (~{estWait} min)
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onSelectTicket(ticket)}
                  >
                    Ver Senha Digital
                  </button>

                  {ticket.status === 'Em Espera' && (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => onCancelTicket(ticket.id)}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
