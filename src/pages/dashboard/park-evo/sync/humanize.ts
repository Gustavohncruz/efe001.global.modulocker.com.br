import type { StatTone } from '@/components/common/stat-card'
import type {
  DeliveryInboxState,
  ResidentOutboxState
} from '@/pages/dashboard/types'

interface KnownError {
  match: RegExp
  text: (found: RegExpMatchArray) => string
}

const DEVICE_NOTIFY_CODES: Record<string, string> = {
  GatewayTimeout:
    'o dispositivo não respondeu a tempo (sem conexão ou fora do ar)',
  NotFound: 'o dispositivo não reconhece o aviso de pendências',
  BadRequest: 'o dispositivo recusou o aviso como inválido'
}

const KNOWN_ERRORS: KnownError[] = [
  {
    match: /Erro ao obter os dados de residente/,
    text: () => 'O morador da encomenda não está no cadastro do condomínio.'
  },
  {
    match: /Erro ao obter os dados de unidade habitacional/,
    text: () => 'A unidade da encomenda não está no cadastro do condomínio.'
  },
  {
    match: /Erro ao obter os dados de condomínio/,
    text: () => 'O armário não está vinculado a um condomínio cadastrado.'
  },
  {
    match: /Payload inválido/,
    text: () => 'A criação chegou incompleta: faltam campos obrigatórios.'
  },
  {
    match: /Falha ao criar delivery em ews006/,
    text: () => 'O servidor de encomendas não aceitou a criação.'
  },
  {
    match: /duplicate key value/,
    text: () => 'Outra cópia da mesma criação foi gravada ao mesmo tempo.'
  },
  {
    match: /não confirmou o aviso de pendências \((\w+)\)/,
    text: ([, code]) =>
      `Aviso ao dispositivo falhou: ${DEVICE_NOTIFY_CODES[code] ?? `código ${code}`}.`
  },
  {
    match: /CONSTRAINT_VIOLATION/,
    text: () =>
      'O dispositivo recusou o envio: o dado conflita com o que já existe nele.'
  },
  {
    match: /Retornou falha sem mensagem/,
    text: () => 'Falha sem detalhe registrado.'
  }
]

export const humanizeError = (message?: string | null): string | null => {
  if (!message) return null

  for (const known of KNOWN_ERRORS) {
    const found = message.match(known.match)
    if (found) return known.text(found)
  }

  return message
}

interface StateLabel {
  label: string
  tone: StatTone
  hint?: string
}

export const UNKNOWN_STATE: StateLabel = { label: '-', tone: 'default' }

export const DELIVERY_STATE: Record<DeliveryInboxState, StateLabel> = {
  exhausted: {
    label: 'Esgotada',
    tone: 'warning',
    hint: 'As tentativas automáticas acabaram.'
  },
  retrying: {
    label: 'Tentando',
    tone: 'primary',
    hint: 'O servidor está tentando sincronizar de novo.'
  },
  permanent: {
    label: 'Falha permanente',
    tone: 'error',
    hint: 'Religar não resolve: corrija a causa antes.'
  }
}

export const RESIDENT_STATE: Record<ResidentOutboxState, StateLabel> = {
  rejected: {
    label: 'Recusado',
    tone: 'error',
    hint: 'O tablet recusou o envio.'
  },
  'rejected-duplicate': {
    label: 'Duplicado',
    tone: 'default',
    hint: 'Já existe um envio igual pendente.'
  },
  'notify-exhausted': {
    label: 'Aviso esgotado',
    tone: 'warning',
    hint: 'As tentativas de avisar o tablet acabaram.'
  },
  'notified-unacked': {
    label: 'Sem confirmação',
    tone: 'warning',
    hint: 'O tablet foi avisado, mas não confirmou.'
  },
  waiting: {
    label: 'Aguardando',
    tone: 'primary',
    hint: 'Aguardando o tablet receber o envio.'
  }
}
