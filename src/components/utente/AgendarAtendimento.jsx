import React, { useMemo, useState } from 'react';
import {
  LOCATION_NAME,
  REFERENCE_DOCUMENTS,
  SERVICES,
} from '../../data/mockData';
import {
  estimateWaitMinutes,
  formatDateLong,
  getTicketQueuePosition,
} from '../../utils/queueHelpers';
import { DigitalTicketCard } from '../DigitalTicketModal';
import {
  IconBirth,
  IconCalendar,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconDocument,
  IconFolderCheck,
  IconIdCard,
  IconInfo,
  IconPin,
  IconTicket,
  IconUser,
} from '../Icons';

const WEEKDAYS = ['Lu', 'Te', 'Me', 'Ju', 'Ve', 'Sá', 'Do'];

function ServiceIcon({ type }) {
  if (type === 'id') return <IconIdCard size={18} />;
  if (type === 'birth') return <IconBirth size={18} />;
  if (type === 'doc') return <IconDocument size={18} />;
  return <IconFolderCheck size={18} />;
}

function buildCalendarDays(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    const iso = `${year}-${mm}-${dd}`;
    const dayOfWeek = new Date(year, monthIndex, d).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isPast = iso < '2026-12-13';
    cells.push({
      day: d,
      iso,
      available: !isWeekend && !isPast,
    });
  }
  return cells;
}

export default function AgendarAtendimento({
  tickets,
  slotAvailability,
  onCreateBooking,
  onGoToMyTickets,
  onCopyCode,
}) {
  const [selectedServiceId, setSelectedServiceId] = useState('bi');
  const [calendarMonth, setCalendarMonth] = useState({ year: 2026, month: 11 }); // Dezembro 2026
  const [selectedDate, setSelectedDate] = useState('2026-12-13');
  const [selectedSlot, setSelectedSlot] = useState('11:00 - 12:00');
  const [priorityType, setPriorityType] = useState('Normal');
  const [citizenName, setCitizenName] = useState('Carlos Manuel Santos');
  const [phone, setPhone] = useState('923 000 000');
  const [referenceDoc, setReferenceDoc] = useState(REFERENCE_DOCUMENTS[1]);
  const [focusedSection, setFocusedSection] = useState(2);
  const [errors, setErrors] = useState({});
  const [confirmedTicket, setConfirmedTicket] = useState(null);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) || SERVICES[0],
    [selectedServiceId]
  );

  const calendarCells = useMemo(
    () => buildCalendarDays(calendarMonth.year, calendarMonth.month),
    [calendarMonth]
  );

  const monthTitle = useMemo(() => {
    const dt = new Date(calendarMonth.year, calendarMonth.month, 1);
    const label = dt.toLocaleDateString('pt-PT', { month: 'short', year: 'numeric' });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [calendarMonth]);

  const currentDaySlots = useMemo(() => {
    return slotAvailability[selectedDate] || slotAvailability.default;
  }, [slotAvailability, selectedDate]);

  const step1Done = Boolean(selectedServiceId);
  const step2Done = Boolean(selectedDate && selectedSlot);
  const step3Done = Boolean(citizenName.trim().length >= 3 && phone.trim().length >= 6);
  const activeStep = confirmedTicket ? 4 : focusedSection;

  const handleMonthStep = (delta) => {
    setCalendarMonth((prev) => {
      const nextDate = new Date(prev.year, prev.month + delta, 1);
      // Limitar navegação entre Dez 2026 e Fev 2027
      if (nextDate < new Date(2026, 11, 1) || nextDate > new Date(2027, 1, 1)) {
        return prev;
      }
      return { year: nextDate.getFullYear(), month: nextDate.getMonth() };
    });
  };

  const handleConfirm = (e) => {
    if (e) e.preventDefault();
    const nextErrors = {};
    if (!citizenName.trim() || citizenName.trim().length < 3) {
      nextErrors.citizenName = 'Indique o nome completo do utente.';
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 9) {
      nextErrors.phone = 'Indique um contacto telefónico válido (9 dígitos).';
    }
    if (!selectedSlot) {
      nextErrors.slot = 'Selecione um horário com vagas disponíveis.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFocusedSection(3);
      return;
    }

    const created = onCreateBooking({
      serviceId: selectedServiceId,
      dateISO: selectedDate,
      slot: selectedSlot,
      priority:
        priorityType === 'Prioritário'
          ? 'Prioritário (Idoso / Mobilidade Reduzida)'
          : 'Normal',
      citizenName: citizenName.trim(),
      phone: phone.trim(),
      referenceDoc,
    });
    setConfirmedTicket(created);
  };

  const handleReset = () => {
    setConfirmedTicket(null);
    setFocusedSection(1);
    setErrors({});
  };

  const liveConfirmedTicket = confirmedTicket
    ? tickets.find((t) => t.id === confirmedTicket.id) || confirmedTicket
    : null;

  const confirmedPosition = liveConfirmedTicket
    ? getTicketQueuePosition(tickets, liveConfirmedTicket.code)
    : null;

  return (
    <div className="card portal-booking-card">
      <div className="portal-card-header">
        <h2>Agendar Atendimento / Emissão de Senha Online</h2>
        <p>
          Faça o agendamento prévio ou retire uma senha digital para atendimento na{' '}
          <strong>{LOCATION_NAME}</strong>.
        </p>
      </div>

      <div className="booking-grid">
        {/* Coluna Esquerda: Stepper */}
        <aside className="booking-stepper" aria-label="Etapas do agendamento">
          <div className="stepper-list">
            <button
              type="button"
              className={`step-item ${activeStep === 1 ? 'active' : ''} ${step1Done && activeStep !== 1 ? 'completed' : ''}`}
              onClick={() => {
                setConfirmedTicket(null);
                setFocusedSection(1);
              }}
            >
              <span className="step-circle">
                {step1Done && activeStep !== 1 ? <IconCheck size={13} /> : '1'}
              </span>
              <span>Selecionar Serviço</span>
            </button>
            <div className="step-connector" />

            <button
              type="button"
              className={`step-item ${activeStep === 2 ? 'active' : ''} ${step2Done && activeStep > 2 ? 'completed' : ''}`}
              onClick={() => {
                setConfirmedTicket(null);
                setFocusedSection(2);
              }}
            >
              <span className="step-circle">
                {step2Done && activeStep > 2 ? <IconCheck size={13} /> : '2'}
              </span>
              <span>Data e Horário</span>
            </button>
            <div className="step-connector" />

            <button
              type="button"
              className={`step-item ${activeStep === 3 ? 'active' : ''} ${step3Done && activeStep > 3 ? 'completed' : ''}`}
              onClick={() => {
                setConfirmedTicket(null);
                setFocusedSection(3);
              }}
            >
              <span className="step-circle">
                {step3Done && activeStep > 3 ? <IconCheck size={13} /> : '3'}
              </span>
              <span>Dados do Utente</span>
            </button>
            <div className="step-connector" />

            <button
              type="button"
              className={`step-item ${activeStep === 4 ? 'active' : ''}`}
              disabled={!confirmedTicket}
            >
              <span className="step-circle">4</span>
              <span>Confirmação &amp; Senha Digital</span>
            </button>
          </div>
        </aside>

        {/* Coluna Central */}
        <div className="booking-form-col">
          {liveConfirmedTicket ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  backgroundColor: '#EAF1F6',
                  border: '1px solid #C9D5DE',
                  borderRadius: 8,
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <IconCheck size={18} />
                  <div>
                    <strong style={{ color: '#18364F', display: 'block' }}>
                      Agendamento confirmado com sucesso!
                    </strong>
                    <span style={{ fontSize: 12.5, color: '#5E6B75' }}>
                      A senha {liveConfirmedTicket.code} foi guardada em Minhas Senhas e integrada na fila.
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={onGoToMyTickets}
                  >
                    <IconTicket size={14} />
                    Ver em Minhas Senhas
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleReset}
                  >
                    Novo Agendamento
                  </button>
                </div>
              </div>

              <DigitalTicketCard
                ticket={liveConfirmedTicket}
                position={confirmedPosition}
                estimatedWait={estimateWaitMinutes(
                  confirmedPosition,
                  liveConfirmedTicket.serviceId
                )}
                onCopyCode={onCopyCode}
              />
            </div>
          ) : (
            <form onSubmit={handleConfirm} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Etapa 1 */}
              <section
                className={`form-section-box ${focusedSection === 1 ? 'focused' : ''}`}
                onClick={() => setFocusedSection(1)}
              >
                <h3 className="form-section-title">
                  <span>1. Escolha o Tipo de Serviço</span>
                </h3>
                <div className="service-grid">
                  {SERVICES.map((svc) => {
                    const selected = svc.id === selectedServiceId;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        className={`service-option ${selected ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedServiceId(svc.id);
                          setFocusedSection(2);
                        }}
                      >
                        <span className="service-option-icon">
                          <ServiceIcon type={svc.icon} />
                        </span>
                        <span className="service-option-name">{svc.name}</span>
                        <span className="service-option-desc">{svc.description}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Etapa 2 */}
              <section
                className={`form-section-box ${focusedSection === 2 ? 'focused' : ''}`}
                onClick={() => setFocusedSection(2)}
              >
                <h3 className="form-section-title">
                  <span>2. Escolha a Data e Horário Disponível</span>
                </h3>

                <div className="datetime-grid">
                  {/* Mini Calendário */}
                  <div className="calendar-box">
                    <div className="calendar-header">
                      <button
                        type="button"
                        className="calendar-nav-btn"
                        onClick={() => handleMonthStep(-1)}
                        aria-label="Mês anterior"
                      >
                        <IconChevronLeft size={14} />
                      </button>
                      <span className="calendar-month">{monthTitle}</span>
                      <button
                        type="button"
                        className="calendar-nav-btn"
                        onClick={() => handleMonthStep(1)}
                        aria-label="Mês seguinte"
                      >
                        <IconChevronRight size={14} />
                      </button>
                    </div>

                    <div className="calendar-weekdays">
                      {WEEKDAYS.map((wd) => (
                        <span key={wd}>{wd}</span>
                      ))}
                    </div>

                    <div className="calendar-days">
                      {calendarCells.map((cell, idx) => {
                        if (!cell) return <span key={`empty-${idx}`} />;
                        const isSelected = cell.iso === selectedDate;
                        const allowDay = cell.available || cell.iso === '2026-12-13';
                        return (
                          <button
                            key={cell.iso}
                            type="button"
                            disabled={!allowDay}
                            className={`calendar-day tabular-nums ${allowDay ? 'available' : ''} ${isSelected ? 'selected' : ''}`}
                            onClick={() => {
                              setSelectedDate(cell.iso);
                              const daySlots = slotAvailability[cell.iso] || slotAvailability.default;
                              const firstOpen = daySlots.find((s) => s.vagas > 0);
                              setSelectedSlot(firstOpen ? firstOpen.id : '');
                            }}
                          >
                            {cell.day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Horários + Tipo */}
                  <div>
                    <div className="slots-area-label">
                      Seleciona a data e horário disponível
                    </div>
                    <div className="slots-grid">
                      {currentDaySlots.map((slot) => {
                        const isExhausted = slot.vagas <= 0;
                        const isSelected = selectedSlot === slot.id;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={isExhausted}
                            className={`slot-btn ${isSelected ? 'selected' : ''}`}
                            onClick={() => setSelectedSlot(slot.id)}
                          >
                            <span className="slot-time tabular-nums">{slot.id}</span>
                            <span className="slot-vagas tabular-nums">
                              {isExhausted ? 'Esgotado' : `${slot.vagas} vagas`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.slot && <div className="field-error">{errors.slot}</div>}

                    <div className="slots-area-label" style={{ marginTop: 6 }}>
                      Tipo de Atendimento
                    </div>
                    <div className="priority-row">
                      <label
                        className={`priority-option ${priorityType === 'Normal' ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="priorityType"
                          checked={priorityType === 'Normal'}
                          onChange={() => setPriorityType('Normal')}
                        />
                        <span>
                          <span className="priority-title">Normal</span>
                        </span>
                      </label>

                      <label
                        className={`priority-option ${priorityType === 'Prioritário' ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="priorityType"
                          checked={priorityType === 'Prioritário'}
                          onChange={() => setPriorityType('Prioritário')}
                        />
                        <span>
                          <span className="priority-title">Prioritário</span>
                          <span className="priority-hint">
                            (Idosos, grávidas, pessoas com mobilidade reduzida)
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </section>

              {/* Etapa 3 */}
              <section
                className={`form-section-box ${focusedSection === 3 ? 'focused' : ''}`}
                onClick={() => setFocusedSection(3)}
              >
                <h3 className="form-section-title">
                  <span>3. Informações do Utente</span>
                </h3>
                <div className="fields-grid">
                  <div className="field-group">
                    <label htmlFor="citizen-name">Nome Completo</label>
                    <input
                      id="citizen-name"
                      type="text"
                      className="field-input"
                      value={citizenName}
                      onChange={(e) => setCitizenName(e.target.value)}
                      placeholder="Ex.: Carlos Manuel Santos"
                    />
                    {errors.citizenName && (
                      <span className="field-error">{errors.citizenName}</span>
                    )}
                  </div>

                  <div className="field-group">
                    <label htmlFor="citizen-phone">Contacto Telefónico</label>
                    <input
                      id="citizen-phone"
                      type="tel"
                      className="field-input tabular-nums"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="923 000 000"
                    />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>

                  <div className="field-group">
                    <label htmlFor="citizen-doc">Documento de Referência</label>
                    <select
                      id="citizen-doc"
                      className="field-select"
                      value={referenceDoc}
                      onChange={(e) => setReferenceDoc(e.target.value)}
                    >
                      {REFERENCE_DOCUMENTS.map((doc) => (
                        <option key={doc} value={doc}>
                          {doc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>
            </form>
          )}
        </div>

        {/* Coluna Direita: Resumo ao vivo em #EAF1F6 */}
        <aside className="booking-summary-col">
          <h3 className="summary-heading">Resumo do Agendamento</h3>
          <div className="summary-panel">
            <h4>Resumo da Reserva</h4>

            <div className="summary-list">
              <div className="summary-row">
                <span className="summary-row-icon">
                  <IconIdCard size={16} />
                </span>
                <span>{selectedService.name}</span>
              </div>

              <div className="summary-row">
                <span className="summary-row-icon">
                  <IconPin size={16} />
                </span>
                <span>{LOCATION_NAME}</span>
              </div>

              <div className="summary-row">
                <span className="summary-row-icon">
                  <IconCalendar size={16} />
                </span>
                <span className="tabular-nums">
                  {formatDateLong(selectedDate)} | {selectedSlot || 'Sem horário'}
                </span>
              </div>

              <div className="summary-row">
                <span className="summary-row-icon">
                  <IconClock size={16} />
                </span>
                <span>
                  {priorityType === 'Prioritário'
                    ? 'Atendimento prioritário no horário agendado'
                    : 'Atendimento normal no horário agendado'}
                </span>
              </div>

              {citizenName.trim() && (
                <div className="summary-row">
                  <span className="summary-row-icon">
                    <IconUser size={16} />
                  </span>
                  <span>
                    {citizenName.trim()}
                    {phone.trim() ? ` • ${phone.trim()}` : ''}
                  </span>
                </div>
              )}
            </div>

            <div className="summary-note">
              <IconInfo size={16} />
              <span>
                A sua senha digital será gerada imediatamente e ficará disponível para consulta no portal.
              </span>
            </div>

            {!liveConfirmedTicket ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirm}
                >
                  Confirmar Agendamento
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleReset}
                >
                  Voltar
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={onGoToMyTickets}
              >
                Abrir Minhas Senhas
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
