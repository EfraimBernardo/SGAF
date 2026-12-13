import React, { useMemo } from 'react';
import { LOCATION_NAME, SERVICES } from '../../data/mockData';
import { isPriorityTicket } from '../../utils/queueHelpers';

export default function MetricsView({ tickets, counters }) {
  const byService = useMemo(() => {
    const total = Math.max(1, tickets.length);
    return SERVICES.map((svc) => {
      const items = tickets.filter((t) => t.serviceId === svc.id);
      const waiting = items.filter((t) => t.status === 'Em Espera').length;
      const done = items.filter((t) => t.status === 'Concluído').length;
      return {
        ...svc,
        count: items.length,
        waiting,
        done,
        pct: Math.round((items.length / total) * 100),
      };
    });
  }, [tickets]);

  const priorityStats = useMemo(() => {
    const prio = tickets.filter((t) => isPriorityTicket(t.priority)).length;
    const norm = tickets.length - prio;
    const total = Math.max(1, tickets.length);
    return {
      prio,
      norm,
      prioPct: Math.round((prio / total) * 100),
      normPct: Math.round((norm / total) * 100),
    };
  }, [tickets]);

  return (
    <div className="analytics-grid">
      <div className="card" style={{ padding: 20 }}>
        <h3 className="section-heading">Fluxo por Tipo de Serviço — {LOCATION_NAME}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {byService.map((svc) => (
            <div key={svc.id}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                  fontSize: 13,
                }}
              >
                <strong style={{ color: '#18364F' }}>{svc.shortName}</strong>
                <span className="tabular-nums" style={{ color: '#5E6B75' }}>
                  {svc.count} senhas ({svc.waiting} em espera • {svc.done} concluídas)
                </span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${svc.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <h3 className="section-heading">Distribuição &amp; Balcões Operacionais</h3>

        <div
          style={{
            backgroundColor: '#EAF1F6',
            border: '1px solid #C9D5DE',
            borderRadius: 8,
            padding: 14,
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#18364F', marginBottom: 8 }}>
            Perfil de Atendimento
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span>Normal: <strong className="tabular-nums">{priorityStats.norm} ({priorityStats.normPct}%)</strong></span>
            <span>Prioritário: <strong className="tabular-nums">{priorityStats.prio} ({priorityStats.prioPct}%)</strong></span>
          </div>
        </div>

        <table className="queue-table">
          <thead>
            <tr>
              <th>Balcão</th>
              <th>Operador</th>
              <th>Especialidade</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {counters.map((c) => (
              <tr key={c.id}>
                <td data-label="Balcão" className="tabular-nums" style={{ fontWeight: 700 }}>{c.id}</td>
                <td data-label="Operador">{c.operator}</td>
                <td data-label="Especialidade">{c.specialty}</td>
                <td data-label="Estado">
                  <span className="badge badge-done">Ativo</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
