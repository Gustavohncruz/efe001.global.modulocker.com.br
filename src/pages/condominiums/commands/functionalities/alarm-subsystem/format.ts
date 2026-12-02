import type {
  IPowerAlarmInput,
  IPowerAlarmState,
  PowerAlarmUnknown
} from '../../types'

const MS_PER_SECOND = 1000

const UNKNOWN: PowerAlarmUnknown = 'UNKNOWN'

const EMPTY = '-'

const isKnown = <T,>(value: T | PowerAlarmUnknown | undefined): value is T =>
  value !== undefined && value !== UNKNOWN

const seconds = (ms: number) =>
  `${(ms / MS_PER_SECOND).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s`

/**
 * @param epochMs instante em ms desde a época
 * @returns data e hora locais, ou `-` quando ainda não houve leitura
 */
export const formatInstant = (epochMs: number | PowerAlarmUnknown | undefined) =>
  isKnown(epochMs) ? new Date(epochMs).toLocaleString('pt-BR') : EMPTY

/**
 * @param value leitura booleana do aparelho
 * @returns o rótulo do valor, ou `-` quando ainda não lido
 */
export const formatFlag = (
  value: boolean | PowerAlarmUnknown | undefined,
  whenTrue: string,
  whenFalse: string
) => (isKnown(value) ? (value ? whenTrue : whenFalse) : EMPTY)

/**
 * @param state retrato do alarme devolvido pelo aparelho
 * @returns situação do alarme e o tom do selo
 */
export const describeWindow = (
  state: IPowerAlarmState
): { label: string; tone: 'success' | 'warning' } => {
  const until = state.window?.until ? formatInstant(state.window.until) : EMPTY

  switch (state.window?.kind) {
    case 'alarm-disabled':
      return { label: `Alarme desligado até ${until}`, tone: 'warning' }
    case 'siren-inhibited':
      return { label: `Sirene inibida até ${until}`, tone: 'warning' }
    default:
      return { label: 'Armado', tone: 'success' }
  }
}

/**
 * @param input padrão da entrada como a fonte guarda
 * @returns o padrão por extenso, ou `-` quando ainda não lido
 */
export const describeFontePattern = (input: IPowerAlarmInput) => {
  if (!isKnown(input.enabled) || !isKnown(input.onMs)) return EMPTY
  if (!input.enabled) return 'Desligado na fonte'

  switch (input.mode) {
    case 'pulse':
      return `Toque único de ${seconds(input.onMs)}`
    case 'cycle':
      return isKnown(input.offMs) && isKnown(input.cycles)
        ? `${input.cycles} toque(s) de ${seconds(input.onMs)}, pausa de ${seconds(input.offMs)}`
        : EMPTY
    case 'continuous':
      return 'Contínuo'
    default:
      return `Modo não reconhecido (${input.mode})`
  }
}

/**
 * @param input entrada lida pelo aparelho
 * @returns o estado da entrada e o tom do selo
 */
export const describeViolation = (
  input: IPowerAlarmInput
): { label: string; tone: 'success' | 'error' | 'default' } => {
  if (!isKnown(input.violated)) return { label: EMPTY, tone: 'default' }
  return input.violated
    ? { label: 'Em violação', tone: 'error' }
    : { label: 'Normal', tone: 'success' }
}
