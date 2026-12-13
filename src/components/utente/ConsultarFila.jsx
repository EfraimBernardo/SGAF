import React, { useMemo, useState } from 'react';
import { LOCATION_NAME, SERVICES } from '../../data/mockData';
import {
  estimateWaitMinutes,
  getTicketQueuePosition,
  getWaitingQueueOrdered,
} from '../../utils/queueHelpers';
import { StatusBadge } from '../DigitalTicketModal';
import { IconArrowRight, IconClock, IconSearch } from '../Icons';

export default function ConsultarFila({ tickets, callHistory }) {
  const [query, setQuery] = useState('');

  const orderedWaiting = useMemo(() => getWaitingQueueOrdered(tickets), [tickets]);
  const servingTickets = useMemo(
    () => tickets.filter((t) => t.status === 'Em Atendimento'),
    [tickets]
  );

  const searchedTicket = useMemo(() => {
    const clean = query.trim().toUpperCase();
    if (!clean) return null;
    return tickets.find((t) => t.code.toUpperCase() === clean) || null;
  }, [tickets, query]);

  const searchedPosition = searchedTicket
    ? getTicketQueuePosition(tickets, searchedTicket.code)
    : null;

  const serviceSummary = useMemo(() => {
    return SERVICES.map((svc) => {
      const waiting = orderedWaiting.filter((t) => t.serviceId === svc.id);
      const next = waiting[0];
      return {
        ...svc,
        waitingCount: waiting.length,
        nextCode: next ? next.code : '—',
        estWait: waiting.length > 0 ? estimateWaitMinutes(waiting.length, svc.id) : 0,
      };
    });
  }, [orderedWaiting]);

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {/* Pesquisa direta de senha */}
      <div className="card" style={{ padding: 22 }}>
        <h2
          style={{
            margin: '0 0 6px',
            fontSize: 19,
            fontFamily: 'var(--font-display)',
            color: '#18364F',
          }}
        >
          Consultar Estado da Fila — {LOCATION_NAME}
        </h2>
        <p style={{ margin: '0 0 16px', fontSize: 13.5, color: '#5E6B75' }}>
          Introduza o código da sua senha para saber a sua posição e o tempo estimado de espera.
        </p>

        <div style={{ display: 'flex', gap: 10, maxWidth: 460, flexWrap: 'wrap' }}>
          <div className="search-box">
            <span className="search-box-icon">
              <IconSearch size={15} />
            </span>
            <input
              type="text"
              className="search-input tabular-nums"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex.: BI-044, PR-021, CR-008..."
            />
          </div>
          {query && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setQuery('')}
            >
              Limpar
            </button>
          )}
        </div>

        {query.trim() && (
          <div
            style={{
              marginTop: 14,
              padding: 14,
              borderRadius: 8,
              backgroundColor: '#EAF1F6',
              border: '1px solid #C9D5DE',
            }}
          >
            {searchedTicket ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <strong className="tabular-nums" style={{ fontSize: 18, color: '#18364F' }}>
                      {searchedTicket.code}
                    </strong>
                    <StatusBadge status={searchedTicket.status} />
                  </div>
                  <div style={{ fontSize: 13, color: '#5E6B75', marginTop: 4 }}>
                    {searchedTicket.serviceName} • {searchedTicket.priority}
                  </div>
                </div>
                <div className="tabular-nums" style={{ fontSize: 13.5, fontWeight: 600, color: '#18364F' }}>
                  {searchedTicket.status === 'Em Atendimento'
                    ? `Em atendimento no ${searchedTicket.counter}`
                    : searchedTicket.status === 'Em Espera' && searchedPosition
                      ? `${searchedPosition}º na fila • Espera estimada: ~${estimateWaitMinutes(searchedPosition, searchedTicket.serviceId)} min`
                      : `Estado: ${searchedTicket.status}`}
                </div>
              </div>
            ) : (
              <span style={{ fontSize: 13, color: '#5E6B75' }}>
                Nenhuma senha encontrada com o código "{query.trim().toUpperCase()}".
              </span>
            )}
          </div>
        )}
      </div>

      {/* Painel em tempo real + resumo por serviço */}
      <div className="analytics-grid">
        <div className="tv-widget">
          <div className="tv-kicker">EM CHAMADA AGORA • {LOCATION_NAME}</div>
          {callHistory[0] ? (
            <div className="tv-highlight-call tabular-nums">
              <span>{callHistory[0].code}</span>
              <IconArrowRight size={18} />
              <span>{callHistory[0].counter.toUpperCase()}</span>
            </div>
          ) : (
            <div className="tv-highlight-call">Sem chamadas ativas</div>
          )}

          <div className="tv-kicker" style={{ marginTop: 6 }}>
            BALCÕES EM ATENDIMENTO &amp; ÚLTIMAS CHAMADAS
          </div>
          <div className="tv-history-list">
            {servingTickets.map((t) => (
              <div key={t.id} className="tv-history-item tabular-nums">
                <span className="tv-history-left">
                  <span>{t.code}</span>
                  <IconArrowRight size={14} />
                  <span>{t.counter}</span>
                </span>
                <span className="tv-history-time">{t.serviceName}</span>
              </div>
            ))}
            {callHistory.slice(1, 4).map((c) => (
              <div key={c.id} className="tv-history-item tabular-nums">
                <span className="tv-history-left">
                  <span>{c.code}</span>
                  <IconArrowRight size={14} />
                  <span>{c.counter}</span>
                </span>
                <span className="tv-history-time">{c.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 className="section-heading">Situação por Serviço</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {serviceSummary.map((svc) => (
              <div
                key={svc.id}
                style={{
                  border: '1px solid #C9D5DE',
                  borderRadius: 8,
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <strong style={{ color: '#18364F', fontSize: 13.5, display: 'block' }}>
                    {svc.shortName}
                  </strong>
                  <span className="tabular-nums" style={{ fontSize: 12, color: '#5E6B75' }}>
                    Próxima senha: <strong>{svc.nextCode}</strong>
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="tabular-nums" style={{ fontWeight: 700, color: '#18364F' }}>
                    {svc.waitingCount} em espera
                  </div>
                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: 12,
                      color: '#5E6B75',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <IconClock size={12} /> ~{svc.estWait} min
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
