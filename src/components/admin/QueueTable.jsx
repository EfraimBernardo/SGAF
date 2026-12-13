import React, { useMemo, useState } from 'react';
import { SERVICES } from '../../data/mockData';
import { isPriorityTicket } from '../../utils/queueHelpers';
import { StatusBadge } from '../DigitalTicketModal';
import { IconFilter, IconSearch } from '../Icons';

const STATUS_FILTERS = [
  'Em Espera',
  'Em Atendimento',
  'Concluído',
  'Não Compareceu',
  'Todos',
];

export default function QueueTable({
  tickets,
  selectedCounter,
  onCallSpecific,
  onCompleteSpecific,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('Em Espera');

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return tickets
      .filter((t) => t.status !== 'Cancelada')
      .filter((t) => (statusFilter === 'Todos' ? true : t.status === statusFilter))
      .filter((t) => (serviceFilter === 'all' ? true : t.serviceId === serviceFilter))
      .filter((t) => {
        if (!q) return true;
        return (
          t.code.toLowerCase().includes(q) ||
          t.serviceName.toLowerCase().includes(q) ||
          t.citizenName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.status === 'Em Espera' && b.status === 'Em Espera') {
          const aP = isPriorityTicket(a.priority) ? 0 : 1;
          const bP = isPriorityTicket(b.priority) ? 0 : 1;
          if (aP !== bP) return aP - bP;
        }
        return a.arrivalTime.localeCompare(b.arrivalTime);
      });
  }, [tickets, searchTerm, serviceFilter, statusFilter]);

  return (
    <div className="min-w-0">
      <h3 className="section-heading">Fila Ativa &amp; Últimas Chamadas</h3>

      <div className="card queue-panel">
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: '#18364F',
            marginBottom: 12,
          }}
        >
          Fila de Espera em Tempo Real
        </div>

        <div className="queue-toolbar">
          <div className="search-box">
            <span className="search-box-icon">
              <IconSearch size={15} />
            </span>
            <input
              type="text"
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar senha, utente..."
            />
          </div>

          <label className="filter-chip" style={{ gap: 6 }}>
            <IconFilter size={13} />
            <select
              aria-label="Filtrar por serviço"
              style={{ border: 'none', background: 'transparent', outline: 'none', color: '#18364F', fontWeight: 600 }}
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
            >
              <option value="all">Todos os Serviços</option>
              {SERVICES.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.shortName}
                </option>
              ))}
            </select>
          </label>

          <select
            aria-label="Filtrar por estado"
            className="filter-chip"
            style={{ fontWeight: 600 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTERS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="table-scroll">
          <table className="queue-table">
            <thead>
              <tr>
                <th>Senha</th>
                <th>Serviço</th>
                <th>Tipo</th>
                <th>Chegada</th>
                <th>Tempo Espera</th>
                <th>Estado</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="queue-empty-cell" style={{ textAlign: 'center', color: '#5E6B75', padding: 24 }}>
                    Nenhuma senha corresponde aos filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredRows.map((ticket) => (
                  <tr key={ticket.id}>
                    <td data-label="Senha" className="ticket-code-cell tabular-nums">
                      <div>{ticket.code}</div>
                      <div style={{ fontSize: 11, fontWeight: 400, color: '#5E6B75' }}>
                        {ticket.citizenName}
                      </div>
                    </td>
                    <td data-label="Serviço">{ticket.serviceName}</td>
                    <td data-label="Tipo">
                      {isPriorityTicket(ticket.priority) ? (
                        <span className="badge badge-priority">{ticket.priority}</span>
                      ) : (
                        <span>Normal</span>
                      )}
                    </td>
                    <td data-label="Chegada" className="tabular-nums">{ticket.arrivalTime}</td>
                    <td data-label="Tempo Espera" className="tabular-nums">{ticket.waitMinutes} min</td>
                    <td data-label="Estado">
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td data-label="Ações">
                      {ticket.status === 'Em Espera' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onCallSpecific(ticket.id)}
                          title={`Chamar para ${selectedCounter}`}
                        >
                          Chamar
                        </button>
                      )}
                      {ticket.status === 'Em Atendimento' && (
                        <button
                          type="button"
                          className="btn btn-success-outline btn-sm"
                          onClick={() => onCompleteSpecific(ticket.id)}
                        >
                          Concluir
                        </button>
                      )}
                      {(ticket.status === 'Concluído' ||
                        ticket.status === 'Não Compareceu') && (
                        <span style={{ fontSize: 12, color: '#5E6B75' }}>
                          {ticket.counter || '—'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
