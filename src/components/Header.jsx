import React from 'react';
import { LOCATION_NAME } from '../data/mockData';
import { formatClockTime } from '../utils/queueHelpers';
import {
  IconBell,
  IconClock,
  IconDashboard,
  IconMonitor,
  IconPin,
  IconUser,
} from './Icons';

export default function Header({
  activeArea,
  onAreaChange,
  now,
  selectedCounterObj,
  waitingCount,
  onOpenTvMode,
  onShowNotification,
}) {
  const formattedDate = now.toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const isUtente = activeArea === 'utente';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-group">
          <div className="brand-badge">SGAF</div>
          <div className="brand-titles">
            <h1 className="brand-title">
              SGAF — Sistema de Gestão e Atendimento de Filas
            </h1>
            <div className="brand-subtitle">
              <span className="brand-location">
                <IconPin size={13} />
                <span>{LOCATION_NAME}</span>
              </span>
              <span className="brand-clock tabular-nums">
                <IconClock size={13} />
                <span>
                  {formattedDate} • {formatClockTime(now)}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="topbar-controls">
          <nav className="mode-switcher" aria-label="Selecionar área do sistema">
            <button
              type="button"
              className={`mode-btn ${isUtente ? 'active' : ''}`}
              onClick={() => onAreaChange('utente')}
            >
              <IconUser size={15} />
              <span>Área do Utente</span>
            </button>
            <button
              type="button"
              className={`mode-btn ${!isUtente ? 'active' : ''}`}
              onClick={() => onAreaChange('admin')}
            >
              <IconDashboard size={15} />
              <span>Painel Administrativo / Balcão</span>
            </button>
          </nav>

          {!isUtente && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onOpenTvMode}
              title="Abrir visualização limpa para TV da Sala de Espera"
            >
              <IconMonitor size={15} />
              <span>Modo TV</span>
            </button>
          )}

          <div className="topbar-user-actions">
            <div className="user-pill">
              <span className="user-avatar">
                {isUtente ? 'CM' : selectedCounterObj?.id.slice(-2) || '03'}
              </span>
              <span>
                {isUtente
                  ? 'Carlos Manuel'
                  : selectedCounterObj?.operator || 'Operador'}
              </span>
              <span className="user-role-tag">
                {isUtente ? 'Utente' : selectedCounterObj?.id || 'Balcão 03'}
              </span>
            </div>

            <button
              type="button"
              className="icon-square-btn"
              onClick={onShowNotification}
              title="Estado atual da fila"
              aria-label="Ver notificações da fila"
            >
              <IconBell size={16} />
              {waitingCount > 0 && (
                <span
                  className="tabular-nums"
                  style={{
                    position: 'absolute',
                    top: -5,
                    right: -5,
                    background: '#18364F',
                    color: '#FFFFFF',
                    fontSize: 10,
                    fontWeight: 700,
                    borderRadius: 999,
                    padding: '1px 5px',
                    border: '1px solid #FFFFFF',
                  }}
                >
                  {waitingCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
