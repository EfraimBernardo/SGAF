import React, { useMemo, useState } from 'react';
import { getWaitingQueueOrdered, isPriorityTicket } from '../../utils/queueHelpers';
import { IconChart, IconDashboard, IconMonitor, IconTicket } from '../Icons';
import CounterControl from './CounterControl';
import MetricsBar from './MetricsBar';
import MetricsView from './MetricsView';
import QueueTable from './QueueTable';
import TotemView from './TotemView';
import WaitingRoomMonitor, { TvFullscreenView } from './WaitingRoomMonitor';

export default function AdminPanel({
  tickets,
  counters,
  selectedCounter,
  onSelectCounter,
  callHistory,
  totalServedBase,
  now,
  tvPulse,
  onCallNext,
  onRecall,
  onComplete,
  onNoShow,
  onCallSpecific,
  onCompleteSpecific,
  onQuickIssue,
  onOpenTvMode,
}) {
  const [adminTab, setAdminTab] = useState('painel');

  const orderedWaiting = useMemo(() => getWaitingQueueOrdered(tickets), [tickets]);
  const waitingPriority = useMemo(
    () => orderedWaiting.filter((t) => isPriorityTicket(t.priority)).length,
    [orderedWaiting]
  );
  const waitingNormal = orderedWaiting.length - waitingPriority;

  const currentCounterTicket = useMemo(
    () =>
      tickets.find(
        (t) => t.status === 'Em Atendimento' && t.counter === selectedCounter
      ) || null,
    [tickets, selectedCounter]
  );

  const nextTicket = orderedWaiting[0] || null;

  const avgWaitMin = useMemo(() => {
    const activeSet = tickets.filter((t) => t.status !== 'Cancelada');
    if (activeSet.length === 0) return 14;
    const sum = activeSet.reduce((acc, t) => acc + (t.waitMinutes || 0), 0);
    return Math.max(4, Math.round(sum / activeSet.length) + 4);
  }, [tickets]);

  const totalServed = useMemo(() => {
    const completedNow = tickets.filter((t) => t.status === 'Concluído').length;
    return totalServedBase + completedNow;
  }, [tickets, totalServedBase]);

  return (
    <div>
      <div className="subnav-bar">
        <div className="subnav-inner">
          <button
            type="button"
            className={`subnav-tab ${adminTab === 'painel' ? 'active' : ''}`}
            onClick={() => setAdminTab('painel')}
          >
            <IconDashboard size={15} />
            <span>Painel de Atendimento</span>
          </button>

          <button
            type="button"
            className={`subnav-tab ${adminTab === 'totem' ? 'active' : ''}`}
            onClick={() => setAdminTab('totem')}
          >
            <IconTicket size={15} />
            <span>Totem / Emissão de Senhas</span>
          </button>

          <button
            type="button"
            className={`subnav-tab ${adminTab === 'tv' ? 'active' : ''}`}
            onClick={() => setAdminTab('tv')}
          >
            <IconMonitor size={15} />
            <span>Painel de TV (Sala de Espera)</span>
          </button>

          <button
            type="button"
            className={`subnav-tab ${adminTab === 'metricas' ? 'active' : ''}`}
            onClick={() => setAdminTab('metricas')}
          >
            <IconChart size={15} />
            <span>Métricas &amp; Fluxo</span>
          </button>
        </div>
      </div>

      {adminTab === 'tv' ? (
        <TvFullscreenView
          callHistory={callHistory}
          tickets={tickets}
          now={now}
          pulseActive={tvPulse}
          onExitTvMode={() => setAdminTab('painel')}
        />
      ) : (
        <main className="main-content">
          {adminTab === 'painel' && (
            <>
              <MetricsBar
                totalServed={totalServed}
                avgWaitMin={avgWaitMin}
                waitingNormal={waitingNormal}
                waitingPriority={waitingPriority}
                counters={counters}
                selectedCounter={selectedCounter}
                onSelectCounter={onSelectCounter}
              />

              <div className="admin-main-grid">
                <CounterControl
                  selectedCounter={selectedCounter}
                  currentTicket={currentCounterTicket}
                  nextTicket={nextTicket}
                  onCallNext={onCallNext}
                  onRecall={onRecall}
                  onComplete={onComplete}
                  onNoShow={onNoShow}
                  onQuickIssue={onQuickIssue}
                />

                <QueueTable
                  tickets={tickets}
                  selectedCounter={selectedCounter}
                  onCallSpecific={onCallSpecific}
                  onCompleteSpecific={onCompleteSpecific}
                />

                <WaitingRoomMonitor
                  callHistory={callHistory}
                  pulseActive={tvPulse}
                  onOpenTvMode={onOpenTvMode}
                />
              </div>
            </>
          )}

          {adminTab === 'totem' && <TotemView onQuickIssue={onQuickIssue} />}

          {adminTab === 'metricas' && (
            <MetricsView tickets={tickets} counters={counters} />
          )}
        </main>
      )}
    </div>
  );
}
