import React from 'react';
import { IconClock, IconCounter, IconUsers } from '../Icons';

export default function MetricsBar({
  totalServed,
  avgWaitMin,
  waitingNormal,
  waitingPriority,
  counters,
  selectedCounter,
  onSelectCounter,
}) {
  const totalWaiting = waitingNormal + waitingPriority;
  const activeCountersCount = counters.filter((c) => c.active).length;

  return (
    <section aria-label="Métricas operacionais">
      <div
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: '#18364F',
          marginBottom: 10,
        }}
      >
        Métricas
      </div>
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">
            <IconUsers size={15} />
            <span>Total de Atendimentos</span>
          </div>
          <div className="metric-value tabular-nums">{totalServed}</div>
          <div className="metric-sub tabular-nums">
            <span style={{ color: '#1E6B3E', fontWeight: 600 }}>
              +{totalWaiting} em espera
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">
            <IconClock size={15} />
            <span>Tempo Médio de Espera</span>
          </div>
          <div className="metric-value tabular-nums">{avgWaitMin} min</div>
          <div className="metric-sub">
            <span>Atualizado em tempo real</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">
            <IconClock size={15} />
            <span>Senhas em Espera</span>
          </div>
          <div className="metric-value tabular-nums">{totalWaiting} utentes</div>
          <div className="metric-sub tabular-nums">
            <span>{waitingNormal} Normal</span>
            <span style={{ color: '#942B2B', fontWeight: 600 }}>
              {waitingPriority} Prioritário
            </span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">
            <IconCounter size={15} />
            <span>Balcões Ativos</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div className="metric-value tabular-nums">
              {activeCountersCount} Balcões
            </div>
            <select
              aria-label="Selecionar balcão de operação"
              className="field-select"
              style={{ width: 'auto', minWidth: 112, height: 32, fontSize: 12.5, fontWeight: 600 }}
              value={selectedCounter}
              onChange={(e) => onSelectCounter(e.target.value)}
            >
              {counters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </div>
          <div className="metric-sub">
            <span>
              Operação ativa: <strong>{selectedCounter}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
