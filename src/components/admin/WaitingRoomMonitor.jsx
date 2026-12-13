import React from 'react';
import { LOCATION_NAME } from '../../data/mockData';
import { formatClockTime } from '../../utils/queueHelpers';
import { IconArrowRight, IconClock, IconMaximize, IconMonitor, IconPin } from '../Icons';

export function TvFullscreenView({
  callHistory,
  tickets,
  now,
  pulseActive,
  onExitTvMode,
  showExitButton = true,
}) {
  const latestCall = callHistory[0];
  const recentCalls = callHistory.slice(1, 6);
  const waitingCount = tickets.filter((t) => t.status === 'Em Espera').length;

  return (
    <div className="tv-fullscreen">
      <div className="tv-fullscreen-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              color: '#18364F',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 18,
              padding: '10px 14px',
              borderRadius: 8,
            }}
          >
            SGAF
          </div>
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              Painel de Chamadas — Sala de Espera
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                color: '#C9D5DE',
                fontSize: 14,
                marginTop: 2,
              }}
            >
              <IconPin size={14} />
              <span>{LOCATION_NAME}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div
            className="tabular-nums"
            style={{
              fontSize: 26,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <IconClock size={22} />
            <span>{formatClockTime(now)}</span>
          </div>

          {showExitButton && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onExitTvMode}
            >
              Sair do Modo TV
            </button>
          )}
        </div>
      </div>

      <div className="tv-fullscreen-grid">
        <div
          className="tv-hero-card"
          style={{
            borderColor: pulseActive ? '#FFFFFF' : 'rgba(255,255,255,0.18)',
            boxShadow: pulseActive ? '0 0 0 4px rgba(234,241,246,0.35)' : 'none',
          }}
        >
          <div
            style={{
              fontSize: 15,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#B7CAD9',
              fontWeight: 600,
            }}
          >
            SENHA EM CHAMADA AGORA
          </div>

          {latestCall ? (
            <>
              <div className="tv-hero-ticket tabular-nums">{latestCall.code}</div>
              <div className="tv-hero-counter tabular-nums">
                Dirija-se ao {latestCall.counter.toUpperCase()}
              </div>
              <div style={{ fontSize: 18, color: '#D3E0EA' }}>
                {latestCall.serviceName} • Chamada às {latestCall.time}
              </div>
            </>
          ) : (
            <div className="tv-hero-ticket">Aguardando próxima chamada</div>
          )}
        </div>

        <div className="tv-recent-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                fontSize: 14,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#B7CAD9',
                fontWeight: 600,
              }}
            >
              ÚLTIMAS CHAMADAS
            </span>
            <span className="tabular-nums" style={{ fontSize: 13, color: '#D3E0EA' }}>
              {waitingCount} utentes em espera
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentCalls.map((call) => (
              <div key={call.id} className="tv-recent-row tabular-nums">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <strong>{call.code}</strong>
                  <IconArrowRight size={18} />
                  <span>{call.counter}</span>
                </span>
                <span style={{ fontSize: 14, color: '#B7CAD9' }}>{call.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          borderTop: '1px solid rgba(255,255,255,0.16)',
          paddingTop: 14,
          display: 'flex',
          justifyContent: 'space-between',
          color: '#B7CAD9',
          fontSize: 13,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <span>SGAF — Sistema de Gestão e Atendimento de Filas</span>
        <span>{LOCATION_NAME}</span>
      </div>
    </div>
  );
}

export default function WaitingRoomMonitor({
  callHistory,
  pulseActive,
  onOpenTvMode,
}) {
  const latestCall = callHistory[0];
  const previousCalls = callHistory.slice(1, 5);

  return (
    <div className="tv-widget-col">
      <div className="section-heading">
        <span>Monitor de TV - Sala de Espera</span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onOpenTvMode}
          title="Visualização limpa em ecrã inteiro para TV"
        >
          <IconMaximize size={13} />
          <span>Ecrã TV</span>
        </button>
      </div>

      <div className={`tv-widget ${pulseActive ? 'pulse' : ''}`}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <span className="tv-kicker" style={{ marginBottom: 0 }}>
            ÚLTIMAS CHAMADAS
          </span>
          <IconMonitor size={14} />
        </div>

        {latestCall ? (
          <div className="tv-highlight-call tabular-nums">
            <span>{latestCall.code}</span>
            <IconArrowRight size={18} />
            <span>{latestCall.counter.toUpperCase()}</span>
          </div>
        ) : (
          <div className="tv-highlight-call">Sem chamadas</div>
        )}

        <div className="tv-history-list">
          {previousCalls.map((call) => (
            <div key={call.id} className="tv-history-item tabular-nums">
              <span className="tv-history-left">
                <span>{call.code}</span>
                <IconArrowRight size={13} />
                <span>{call.counter}</span>
              </span>
              <span className="tv-history-time">{call.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
