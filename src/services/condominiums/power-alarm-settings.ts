import type { ICondoDeviceSetting } from '@/pages/condominiums/types'
import type {
  IPowerAlarmParams,
  PowerAlarmSirenMode
} from '@/pages/condominiums/commands/types'

export const POWER_ALARM_INPUT_COUNT = 2

const MS_PER_SECOND = 1000

const SIREN_MODES: PowerAlarmSirenMode[] = ['pulse', 'cycle', 'continuous']

const SCAN_INTERVAL_KEY = 'ALARM_SCAN_INTERVAL_MS'

const inputKeys = (input: number) => ({
  enabled: `ALARM_INPUT${input}_ENABLED`,
  mode: `ALARM_INPUT${input}_SIREN_MODE`,
  onMs: `ALARM_INPUT${input}_SIREN_ON_MS`,
  offMs: `ALARM_INPUT${input}_SIREN_OFF_MS`,
  cycles: `ALARM_INPUT${input}_SIREN_CYCLES`
})

const inputNumbers = Array.from(
  { length: POWER_ALARM_INPUT_COUNT },
  (_, index) => index + 1
)

const allKeys = [
  ...inputNumbers.flatMap((input) => Object.values(inputKeys(input))),
  SCAN_INTERVAL_KEY
]

const toSeconds = (ms: unknown) => Number(ms) / MS_PER_SECOND

const toMs = (seconds: number) => Math.round(seconds * MS_PER_SECOND)

const toMode = (value: unknown): PowerAlarmSirenMode =>
  SIREN_MODES.includes(value as PowerAlarmSirenMode)
    ? (value as PowerAlarmSirenMode)
    : 'pulse'

/**
 * @param settings settings do aparelho vindas do ews008 (valores já tipados)
 * @returns parâmetros do alarme em segundos, ou `null` quando alguma chave do
 * alarme ainda não existe no ews008 para o aparelho
 */
export const toPowerAlarmParams = (
  settings: ICondoDeviceSetting[] | undefined
): IPowerAlarmParams | null => {
  const byKey = new Map((settings ?? []).map((setting) => [setting.key, setting]))

  if (!allKeys.every((key) => byKey.has(key))) return null

  const valueOf = (key: string) => byKey.get(key)?.value

  return {
    inputs: inputNumbers.map((input) => {
      const keys = inputKeys(input)
      return {
        enabled: String(valueOf(keys.enabled)) === 'true',
        mode: toMode(valueOf(keys.mode)),
        onSeconds: toSeconds(valueOf(keys.onMs)),
        offSeconds: toSeconds(valueOf(keys.offMs)),
        cycles: Number(valueOf(keys.cycles))
      }
    }),
    scanIntervalSeconds: toSeconds(valueOf(SCAN_INTERVAL_KEY))
  }
}

/**
 * @param settings settings do aparelho vindas do ews008
 * @param params parâmetros editados na tela, em segundos
 * @returns só as settings que mudaram, no formato do `PUT /device-settings`
 * (tempos convertidos para ms)
 */
export const toPowerAlarmSettingChanges = (
  settings: ICondoDeviceSetting[] | undefined,
  params: IPowerAlarmParams
): { id: string; value: unknown }[] => {
  const byKey = new Map((settings ?? []).map((setting) => [setting.key, setting]))

  const desired: [string, unknown][] = [
    ...params.inputs.flatMap((input, index): [string, unknown][] => {
      const keys = inputKeys(index + 1)
      return [
        [keys.enabled, input.enabled],
        [keys.mode, input.mode],
        [keys.onMs, toMs(input.onSeconds)],
        [keys.offMs, toMs(input.offSeconds)],
        [keys.cycles, Number(input.cycles)]
      ]
    }),
    [SCAN_INTERVAL_KEY, toMs(params.scanIntervalSeconds)]
  ]

  return desired
    .map(([key, value]) => ({ setting: byKey.get(key), value }))
    .filter(
      ({ setting, value }) => setting && String(setting.value) !== String(value)
    )
    .map(({ setting, value }) => ({ id: setting!.id, value }))
}
