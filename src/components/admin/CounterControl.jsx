import React from 'react';
import {
  IconArrowRight,
  IconBan,
  IconBirth,
  IconCheck,
  IconDocument,
  IconFolderCheck,
  IconIdCard,
  IconRefresh,
} from '../Icons';

export default function CounterControl({
  selectedCounter,
  currentTicket,
  nextTicket,
  onCallNext,
  onRecall,
  onComplete,
  onNoShow,
  onQuickIssue,
}) {
  return (
    <div className="min-w-0">
      <h3 className="section-heading">Operação &amp; Chamada de Senha</h3>

      <div className="card counter-panel">
        <div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: '#18364F',
              marginBottom: 12,
            }}
          >
            Controlo de Chamada — {selectedCounter}
          </div>

          <div className="current-call-box">
            <div className="current-call-top">
              <span className="current-call-kicker">SENHA ATUAL EM ATENDIMENTO:</span>
              {currentTicket ? (
                <span className="badge badge-serving">Em Atendimento</span>
              ) : (
                <span className="badge badge-done">Balcão Livre</span>
              )}
            </div>

            <div className="current-call-code tabular-nums">
              {currentTicket ? currentTicket.code : '---'}
            </div>

            <div className="current-call-meta">
              {currentTicket
                ? `${currentTicket.serviceName} • ${currentTicket.citizenName} (${currentTicket.priority})`
                : 'Nenhuma senha ativa neste balcão. Clique em Chamar Próxima.'}
            </div>

            <div className="call-actions-grid">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!nextTicket}
                onClick={onCallNext}
              >
                <IconArrowRight size={14} />
                <span className="tabular-nums">
                  {nextTicket
                    ? `Chamar Próxima (${nextTicket.code})`
                    : 'Sem Senhas'}
                </span>
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                disabled={!currentTicket}
                onClick={onRecall}
              >
                <IconRefresh size={14} />
                <span>Chamar Novamente</span>
              </button>

              <button
                type="button"
                className="btn btn-success-outline"
                disabled={!currentTicket}
                onClick={onComplete}
              >
                <IconCheck size={14} />
                <span>Concluir Atendimento</span>
              </button>

              <button
                type="button"
                className="btn btn-danger-outline"
                disabled={!currentTicket}
                onClick={onNoShow}
              >
                <IconBan size={14} />
                <span>Não Compareceu</span>
              </button>
            </div>
          </div>
        </div>

        <div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: '#18364F',
              marginBottom: 10,
            }}
          >
            Emitir Nova Senha
          </div>

          <div className="quick-issue-grid">
            <button
              type="button"
              className="quick-issue-btn"
              onClick={() => onQuickIssue('bi', false)}
            >
              <IconIdCard size={16} />
              <span>BI - Bilhete de Identidade (Normal)</span>
            </button>

            <button
              type="button"
              className="quick-issue-btn"
              onClick={() => onQuickIssue('bi', true)}
            >
              <IconIdCard size={16} />
              <span>BI - Bilhete de Identidade (Prioritário)</span>
            </button>

            <button
              type="button"
              className="quick-issue-btn"
              onClick={() => onQuickIssue('nascimento', false)}
            >
              <IconBirth size={16} />
              <span>Registo de Nascimento</span>
            </button>

            <button
              type="button"
              className="quick-issue-btn"
              onClick={() => onQuickIssue('certidoes', false)}
            >
              <IconDocument size={16} />
              <span>Certidões / Outros</span>
            </button>

            <button
              type="button"
              className="quick-issue-btn full-span"
              onClick={() => onQuickIssue('levantamento', false)}
            >
              <IconFolderCheck size={16} />
              <span>Levantamento de Documentos</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
