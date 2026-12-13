import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DigitalTicketModal from './components/DigitalTicketModal';
import Header from './components/Header';
import { IconCheck } from './components/Icons';
import AdminPanel from './components/admin/AdminPanel';
import { TvFullscreenView } from './components/admin/WaitingRoomMonitor';
import UtentePortal from './components/utente/UtentePortal';
import {
  COUNTERS,
  INITIAL_CALL_HISTORY,
  INITIAL_TICKETS,
  LOCATION_NAME,
  SERVICES,
  TIME_SLOTS_TEMPLATE,
} from './data/mockData';
import {
  estimateWaitMinutes,
  formatShortTime,
  generateNextTicketCode,
  getTicketQueuePosition,
  getWaitingQueueOrdered,
  isPriorityTicket,
} from './utils/queueHelpers';

export default function App() {
  const [activeArea, setActiveArea] = useState('utente');
  const [now, setNow] = useState(() => new Date());
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [callHistory, setCallHistory] = useState(INITIAL_CALL_HISTORY);
  const [selectedCounter, setSelectedCounter] = useState('Balcão 03');
  const [tvOverlayOpen, setTvOverlayOpen] = useState(false);
  const [tvPulse, setTvPulse] = useState(false);
  const [modalTicketId, setModalTicketId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [slotAvailability, setSlotAvailability] = useState({
    default: TIME_SLOTS_TEMPLATE,
  });

  // Base de atendimentos anteriores do dia (139 + 3 concluídos iniciais = 142)
  const totalServedBase = 139;

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const t = setTimeout(() => setToastMessage(null), 3600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const triggerTvPulse = useCallback(() => {
    setTvPulse(true);
    setTimeout(() => setTvPulse(false), 1800);
  }, []);

  const selectedCounterObj = useMemo(
    () => COUNTERS.find((c) => c.id === selectedCounter) || COUNTERS[2],
    [selectedCounter]
  );

  const waitingCount = useMemo(
    () => tickets.filter((t) => t.status === 'Em Espera').length,
    [tickets]
  );

  const handleCreateBooking = useCallback(
    ({ serviceId, dateISO, slot, priority, citizenName, phone, referenceDoc }) => {
      const service = SERVICES.find((s) => s.id === serviceId) || SERVICES[0];
      const prio = isPriorityTicket(priority);
      const code = generateNextTicketCode(tickets, serviceId, prio);
      const newTicket = {
        id: `t-${Date.now()}`,
        code,
        serviceId,
        serviceName: service.shortName,
        priority,
        citizenName,
        phone,
        referenceDoc,
        arrivalTime: formatShortTime(new Date()),
        waitMinutes: 0,
        status: 'Em Espera',
        counter: null,
        origin: 'Portal Online',
        location: LOCATION_NAME,
        dateISO,
        slot,
        isUserTicket: true,
      };

      setTickets((prev) => [...prev, newTicket]);

      setSlotAvailability((prev) => {
        const daySlots = prev[dateISO] || prev.default;
        const updatedDay = daySlots.map((s) =>
          s.id === slot ? { ...s, vagas: Math.max(0, s.vagas - 1) } : s
        );
        return { ...prev, [dateISO]: updatedDay };
      });

      showToast(`Senha digital ${code} emitida para ${LOCATION_NAME}.`);
      return newTicket;
    },
    [tickets, showToast]
  );

  const handleQuickIssue = useCallback(
    (serviceId, isPriority) => {
      const service = SERVICES.find((s) => s.id === serviceId) || SERVICES[0];
      const code = generateNextTicketCode(tickets, serviceId, isPriority);
      const newTicket = {
        id: `t-${Date.now()}`,
        code,
        serviceId,
        serviceName: service.shortName,
        priority: isPriority ? 'Prioritário (Presencial)' : 'Normal',
        citizenName: 'Utente Presencial',
        phone: '—',
        referenceDoc: 'Atendimento Presencial',
        arrivalTime: formatShortTime(new Date()),
        waitMinutes: 0,
        status: 'Em Espera',
        counter: null,
        origin: 'Presencial',
        location: LOCATION_NAME,
        dateISO: '2026-12-13',
        slot: 'Presencial',
      };

      setTickets((prev) => [...prev, newTicket]);
      showToast(`Senha presencial ${code} (${service.shortName}) emitida.`);
      return newTicket;
    },
    [tickets, showToast]
  );

  const callTicketToCounter = useCallback(
    (targetTicketId) => {
      const target = tickets.find((t) => t.id === targetTicketId);
      if (!target) return;

      const timeStr = formatShortTime(new Date());
      setTickets((prev) =>
        prev.map((t) => {
          if (t.status === 'Em Atendimento' && t.counter === selectedCounter) {
            return { ...t, status: 'Concluído' };
          }
          if (t.id === targetTicketId) {
            return { ...t, status: 'Em Atendimento', counter: selectedCounter };
          }
          return t;
        })
      );

      setCallHistory((prev) => [
        {
          id: `c-${Date.now()}`,
          code: target.code,
          counter: selectedCounter,
          time: timeStr,
          serviceName: target.serviceName,
        },
        ...prev.slice(0, 9),
      ]);

      triggerTvPulse();
      showToast(`Chamada enviada: ${target.code} → ${selectedCounter}.`);
    },
    [tickets, selectedCounter, triggerTvPulse, showToast]
  );

  const handleCallNext = useCallback(() => {
    const ordered = getWaitingQueueOrdered(tickets);
    if (ordered.length === 0) {
      showToast('Não existem senhas em espera na fila.');
      return;
    }
    callTicketToCounter(ordered[0].id);
  }, [tickets, callTicketToCounter, showToast]);

  const handleRecall = useCallback(() => {
    const active = tickets.find(
      (t) => t.status === 'Em Atendimento' && t.counter === selectedCounter
    );
    if (!active) return;

    const timeStr = formatShortTime(new Date());
    setCallHistory((prev) => [
      {
        id: `c-${Date.now()}`,
        code: active.code,
        counter: selectedCounter,
        time: timeStr,
        serviceName: active.serviceName,
      },
      ...prev.filter((item) => item.code !== active.code).slice(0, 9),
    ]);
    triggerTvPulse();
    showToast(`A chamar novamente: ${active.code} → ${selectedCounter}.`);
  }, [tickets, selectedCounter, triggerTvPulse, showToast]);

  const handleCompleteCurrent = useCallback(() => {
    const active = tickets.find(
      (t) => t.status === 'Em Atendimento' && t.counter === selectedCounter
    );
    if (!active) return;

    setTickets((prev) =>
      prev.map((t) => (t.id === active.id ? { ...t, status: 'Concluído' } : t))
    );
    showToast(`Atendimento da senha ${active.code} concluído no ${selectedCounter}.`);
  }, [tickets, selectedCounter, showToast]);

  const handleNoShowCurrent = useCallback(() => {
    const active = tickets.find(
      (t) => t.status === 'Em Atendimento' && t.counter === selectedCounter
    );
    if (!active) return;

    setTickets((prev) =>
      prev.map((t) =>
        t.id === active.id ? { ...t, status: 'Não Compareceu' } : t
      )
    );
    showToast(`Senha ${active.code} marcada como Não Compareceu.`);
  }, [tickets, selectedCounter, showToast]);

  const handleCompleteSpecific = useCallback(
    (ticketId) => {
      const target = tickets.find((t) => t.id === ticketId);
      if (!target) return;
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: 'Concluído' } : t))
      );
      showToast(`Atendimento da senha ${target.code} concluído.`);
    },
    [tickets, showToast]
  );

  const handleCancelTicket = useCallback(
    (ticketId) => {
      const target = tickets.find((t) => t.id === ticketId);
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: 'Cancelada' } : t))
      );
      if (target) {
        showToast(`Agendamento ${target.code} cancelado.`);
      }
    },
    [tickets, showToast]
  );

  const handleCopyCode = useCallback(
    (code) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      showToast(`Código ${code} copiado.`);
    },
    [showToast]
  );

  const modalTicket = useMemo(
    () => tickets.find((t) => t.id === modalTicketId) || null,
    [tickets, modalTicketId]
  );

  const modalPosition = modalTicket
    ? getTicketQueuePosition(tickets, modalTicket.code)
    : null;

  if (tvOverlayOpen) {
    return (
      <TvFullscreenView
        callHistory={callHistory}
        tickets={tickets}
        now={now}
        pulseActive={tvPulse}
        onExitTvMode={() => setTvOverlayOpen(false)}
      />
    );
  }

  return (
    <div className="app-shell">
      <Header
        activeArea={activeArea}
        onAreaChange={setActiveArea}
        now={now}
        selectedCounterObj={selectedCounterObj}
        waitingCount={waitingCount}
        onOpenTvMode={() => setTvOverlayOpen(true)}
        onShowNotification={() =>
          showToast(
            `${waitingCount} utentes em espera atualmente na ${LOCATION_NAME}.`
          )
        }
      />

      {activeArea === 'utente' ? (
        <UtentePortal
          tickets={tickets}
          callHistory={callHistory}
          slotAvailability={slotAvailability}
          onCreateBooking={handleCreateBooking}
          onCancelTicket={handleCancelTicket}
          onSelectTicket={(ticket) => setModalTicketId(ticket.id)}
          onCopyCode={handleCopyCode}
        />
      ) : (
        <AdminPanel
          tickets={tickets}
          counters={COUNTERS}
          selectedCounter={selectedCounter}
          onSelectCounter={setSelectedCounter}
          callHistory={callHistory}
          totalServedBase={totalServedBase}
          now={now}
          tvPulse={tvPulse}
          onCallNext={handleCallNext}
          onRecall={handleRecall}
          onComplete={handleCompleteCurrent}
          onNoShow={handleNoShowCurrent}
          onCallSpecific={callTicketToCounter}
          onCompleteSpecific={handleCompleteSpecific}
          onQuickIssue={handleQuickIssue}
          onOpenTvMode={() => setTvOverlayOpen(true)}
        />
      )}

      <DigitalTicketModal
        ticket={modalTicket}
        position={modalPosition}
        estimatedWait={
          modalTicket
            ? estimateWaitMinutes(modalPosition, modalTicket.serviceId)
            : 0
        }
        onClose={() => setModalTicketId(null)}
        onCopyCode={handleCopyCode}
      />

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <IconCheck size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
