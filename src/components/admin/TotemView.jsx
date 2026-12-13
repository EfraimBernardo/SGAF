import React, { useState } from 'react';
import { LOCATION_NAME, SERVICES } from '../../data/mockData';
import { DigitalTicketCard } from '../DigitalTicketModal';
import {
  IconBirth,
  IconDocument,
  IconFolderCheck,
  IconIdCard,
  IconTicket,
} from '../Icons';

function ServiceIcon({ type }) {
  if (type === 'id') return <IconIdCard size={22} />;
  if (type === 'birth') return <IconBirth size={22} />;
  if (type === 'doc') return <IconDocument size={22} />;
  return <IconFolderCheck size={22} />;
}

export default function TotemView({ onQuickIssue }) {
  const [lastIssued, setLastIssued] = useState(null);
  const [priorityMode, setPriorityMode] = useState(false);

  const handleEmit = (serviceId) => {
    const ticket = onQuickIssue(serviceId, priorityMode);
    setLastIssued(ticket);
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="card" style={{ padding: 24 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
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
                fontSize: 20,
                fontFamily: 'var(--font-display)',
                color: '#18364F',
              }}
            >
              Totem / Emissão Presencial de Senhas
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: '#5E6B75' }}>
              {LOCATION_NAME} — Toque no serviço pretendido para retirar a sua senha imediata.
            </p>
          </div>

          <div className="mode-switcher">
            <button
              type="button"
              className={`mode-btn ${!priorityMode ? 'active' : ''}`}
              onClick={() => setPriorityMode(false)}
            >
              Atendimento Normal
            </button>
            <button
              type="button"
              className={`mode-btn ${priorityMode ? 'active' : ''}`}
              onClick={() => setPriorityMode(true)}
            >
              Atendimento Prioritário
            </button>
          </div>
        </div>

        <div className="totem-grid">
          {SERVICES.map((svc) => (
            <button
              key={svc.id}
              type="button"
              className="totem-tile"
              onClick={() => handleEmit(svc.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 8,
                    backgroundColor: '#EAF1F6',
                    border: '1px solid #C9D5DE',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#18364F',
                    flexShrink: 0,
                  }}
                >
                  <ServiceIcon type={svc.icon} />
                </span>
                <div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#18364F',
                      marginBottom: 3,
                    }}
                  >
                    {svc.name}
                  </div>
                  <div style={{ fontSize: 13, color: '#5E6B75' }}>{svc.description}</div>
                </div>
              </div>

              <span className="btn btn-primary btn-sm">
                <IconTicket size={14} />
                Emitir
              </span>
            </button>
          ))}
        </div>
      </div>

      {lastIssued && (
        <div>
          <h3 className="section-heading">Última Senha Emitida no Totem</h3>
          <DigitalTicketCard ticket={lastIssued} />
        </div>
      )}
    </div>
  );
}
