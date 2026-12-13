import React, { useState } from 'react';
import { IconCalendar, IconSearch, IconTicket } from '../Icons';
import AgendarAtendimento from './AgendarAtendimento';
import ConsultarFila from './ConsultarFila';
import MinhasSenhas from './MinhasSenhas';

export default function UtentePortal({
  tickets,
  callHistory,
  slotAvailability,
  onCreateBooking,
  onCancelTicket,
  onSelectTicket,
  onCopyCode,
}) {
  const [subTab, setSubTab] = useState('agendar');
  const userTicketsCount = tickets.filter((t) => t.isUserTicket).length;

  const breadcrumbLabel =
    subTab === 'agendar'
      ? 'Agendamentos'
      : subTab === 'minhas'
        ? 'Minhas Senhas'
        : 'Consultar Estado da Fila';

  return (
    <div>
      <div className="subnav-bar">
        <div className="subnav-inner">
          <button
            type="button"
            className={`subnav-tab ${subTab === 'agendar' ? 'active' : ''}`}
            onClick={() => setSubTab('agendar')}
          >
            <IconCalendar size={15} />
            <span>Agendar Atendimento</span>
          </button>

          <button
            type="button"
            className={`subnav-tab ${subTab === 'minhas' ? 'active' : ''}`}
            onClick={() => setSubTab('minhas')}
          >
            <IconTicket size={15} />
            <span>Minhas Senhas</span>
            <span className="subnav-count tabular-nums">{userTicketsCount}</span>
          </button>

          <button
            type="button"
            className={`subnav-tab ${subTab === 'fila' ? 'active' : ''}`}
            onClick={() => setSubTab('fila')}
          >
            <IconSearch size={15} />
            <span>Consultar Estado da Fila</span>
          </button>
        </div>
      </div>

      <main className="main-content">
        <div className="breadcrumb">
          <span>Portal do Utente</span>
          <span>/</span>
          <strong>{breadcrumbLabel}</strong>
        </div>

        {subTab === 'agendar' && (
          <AgendarAtendimento
            tickets={tickets}
            slotAvailability={slotAvailability}
            onCreateBooking={onCreateBooking}
            onGoToMyTickets={() => setSubTab('minhas')}
            onCopyCode={onCopyCode}
          />
        )}

        {subTab === 'minhas' && (
          <MinhasSenhas
            tickets={tickets}
            onSelectTicket={onSelectTicket}
            onCancelTicket={onCancelTicket}
            onGoToBooking={() => setSubTab('agendar')}
          />
        )}

        {subTab === 'fila' && (
          <ConsultarFila tickets={tickets} callHistory={callHistory} />
        )}
      </main>
    </div>
  );
}
