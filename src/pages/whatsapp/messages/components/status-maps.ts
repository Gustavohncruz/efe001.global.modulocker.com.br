import {
  IconAlertTriangle,
  IconBan,
  IconCheck,
  IconChecks,
  IconClock,
  IconMailOpened,
  type Icon
} from '@tabler/icons-react'
import type { StatTone } from '@/components/common'
import type { IWppMessage } from '../../types'

export interface IMessageStatus {
  label: string
  tone: StatTone
  Icon: Icon
}

export const messageStatus = (
  message: Pick<IWppMessage, 'effectiveStatus' | 'internalStatus'>
): IMessageStatus => {
  switch (message.effectiveStatus) {
    case 'read':
      return { label: 'Lida', tone: 'success', Icon: IconMailOpened }
    case 'delivered':
      return { label: 'Entregue', tone: 'primary', Icon: IconChecks }
    case 'undelivered':
    case 'failed':
      return { label: 'Não recebida', tone: 'error', Icon: IconAlertTriangle }
    case 'sent':
    case 'sending':
    case 'queued':
    case 'accepted':
    case 'scheduled':
      return { label: 'Enviada', tone: 'default', Icon: IconCheck }
  }

  switch (message.internalStatus) {
    case 'FORMAT_ERROR':
      return { label: 'Erro de formato', tone: 'error', Icon: IconBan }
    case 'SEND_ERROR':
      return { label: 'Falha no envio', tone: 'error', Icon: IconAlertTriangle }
    case 'SENT':
      return { label: 'Enviada', tone: 'default', Icon: IconCheck }
    default:
      return { label: 'Pendente', tone: 'warning', Icon: IconClock }
  }
}

/** Nome amigável do formatter; desconhecido cai no nome cru do backend. */
export const formatterLabel = (formatter?: string) => {
  const labels: Record<string, string> = {
    DELIVERY_AVAILABLE: 'Encomenda disponível',
    DELIVERY_AVAILABLE_V2: 'Encomenda disponível (condo-evo)',
    DELIVERY_COLLECTED: 'Encomenda coletada',
    DELIVERY_CANCELED: 'Encomenda cancelada',
    DELIVERY_DOOR_LEFT_OPEN: 'Porta aberta',
    CONDO_ADMIN_INVITE: 'Convite de administrador',
    ENROLL_SESSION_LINK: 'Link de cadastro do morador',
    PSW_RECOVERY: 'Recuperação de senha',
    MAINTENENCE_ACCESS: 'Acesso de manutenção',
    SS_DOOR_OPEN: 'Self storage: porta aberta',
    SS_COLLECTED: 'Self storage: coletada',
    SS_RENTAL_RECEIPT: 'Self storage: recibo',
    VS_MANAGER_INVITE: 'VoltStation: convite',
    DEV_TECHNICIAN_QRCODE: 'QR Code de técnico'
  }

  return labels[formatter ?? ''] ?? formatter ?? '-'
}

export const sourceLabel = (source?: string) => {
  const labels: Record<string, string> = {
    EWS006_CONDO: 'Condomínio (evo)',
    EWS027_DELPHI: 'Legado (Delphi)',
    INTERNAL_API: 'Interno',
    SELF_STORAGE: 'Self Storage',
    VOLT_STATION: 'VoltStation',
    DEVICE: 'Dispositivo',
    INDETERMINADO: 'Indeterminado'
  }

  return labels[source ?? ''] ?? source ?? '-'
}

/** Status interno do ews003 em texto legível (usado no detalhe). */
export const internalStatusLabel = (status?: string) => {
  const labels: Record<string, string> = {
    PENDING: 'Pendente',
    SENT: 'Enviada',
    SEND_ERROR: 'Falha no envio',
    FORMAT_ERROR: 'Erro de formato'
  }

  return labels[status ?? ''] ?? status ?? '-'
}

export const errorFamilyLabel = (family?: string | null) => {
  const labels: Record<string, string> = {
    INVALID_NUMBER: 'Número inválido',
    RECIPIENT_BLOCKED: 'Destinatário bloqueou',
    TEMPLATE_CONTENT: 'Problema no template',
    RATE_LIMIT: 'Limite de envio',
    ACCOUNT_CONFIG: 'Configuração da conta',
    TRANSIENT: 'Falha temporária',
    OTHER: 'Outro'
  }

  return family ? (labels[family] ?? family) : undefined
}

/** Texto consolidado do erro (código + família), ou undefined se não houver. */
export const errorText = (
  code?: string | null,
  family?: string | null
): string | undefined =>
  code ? [code, errorFamilyLabel(family)].filter(Boolean).join(' · ') : undefined
