import {
  toPowerAlarmParams,
  toPowerAlarmSettingChanges
} from '@/services/condominiums/power-alarm-settings'
import type { ICondoDeviceSetting } from '@/pages/condominiums/types'

const setting = (key: string, value: unknown): ICondoDeviceSetting => ({
  id: `id-${key}`,
  key,
  value,
  type: 'Number',
  description: '',
  code: '',
  frontendEditable: true
})

const factorySettings = (): ICondoDeviceSetting[] => [
  ...[1, 2].flatMap((n) => [
    setting(`ALARM_INPUT${n}_ENABLED`, true),
    setting(`ALARM_INPUT${n}_SIREN_MODE`, 'pulse'),
    setting(`ALARM_INPUT${n}_SIREN_ON_MS`, 15000),
    setting(`ALARM_INPUT${n}_SIREN_OFF_MS`, 10000),
    setting(`ALARM_INPUT${n}_SIREN_CYCLES`, 1)
  ]),
  setting('ALARM_SCAN_INTERVAL_MS', 30000),
  setting('UPLOAD_OCR_LOG', false)
]

describe('toPowerAlarmParams', () => {
  it('converte as settings do ews008 em segundos por entrada', () => {
    const params = toPowerAlarmParams(factorySettings())

    expect(params).toEqual({
      inputs: [
        { enabled: true, mode: 'pulse', onSeconds: 15, offSeconds: 10, cycles: 1 },
        { enabled: true, mode: 'pulse', onSeconds: 15, offSeconds: 10, cycles: 1 }
      ],
      scanIntervalSeconds: 30
    })
  })

  it('aceita booleano vindo como texto', () => {
    const settings = factorySettings().map((s) =>
      s.key === 'ALARM_INPUT2_ENABLED' ? { ...s, value: 'false' } : s
    )

    expect(toPowerAlarmParams(settings)?.inputs[1].enabled).toBe(false)
  })

  it('modo desconhecido cai em toque único', () => {
    const settings = factorySettings().map((s) =>
      s.key === 'ALARM_INPUT1_SIREN_MODE' ? { ...s, value: 'toff' } : s
    )

    expect(toPowerAlarmParams(settings)?.inputs[0].mode).toBe('pulse')
  })

  it('devolve null quando falta alguma chave do alarme no ews008', () => {
    const settings = factorySettings().filter(
      (s) => s.key !== 'ALARM_INPUT2_SIREN_CYCLES'
    )

    expect(toPowerAlarmParams(settings)).toBeNull()
    expect(toPowerAlarmParams(undefined)).toBeNull()
  })
})

describe('toPowerAlarmSettingChanges', () => {
  it('sem alteração não envia nada', () => {
    const settings = factorySettings()
    const params = toPowerAlarmParams(settings)!

    expect(toPowerAlarmSettingChanges(settings, params)).toEqual([])
  })

  it('envia só o que mudou, com os tempos em ms', () => {
    const settings = factorySettings()
    const params = toPowerAlarmParams(settings)!
    params.inputs[0] = {
      enabled: false,
      mode: 'cycle',
      onSeconds: 2.5,
      offSeconds: 0.5,
      cycles: 4
    }
    params.scanIntervalSeconds = 60

    expect(toPowerAlarmSettingChanges(settings, params)).toEqual([
      { id: 'id-ALARM_INPUT1_ENABLED', value: false },
      { id: 'id-ALARM_INPUT1_SIREN_MODE', value: 'cycle' },
      { id: 'id-ALARM_INPUT1_SIREN_ON_MS', value: 2500 },
      { id: 'id-ALARM_INPUT1_SIREN_OFF_MS', value: 500 },
      { id: 'id-ALARM_INPUT1_SIREN_CYCLES', value: 4 },
      { id: 'id-ALARM_SCAN_INTERVAL_MS', value: 60000 }
    ])
  })

  it('arredonda os segundos para o ms inteiro', () => {
    const settings = factorySettings()
    const params = toPowerAlarmParams(settings)!
    params.inputs[1].onSeconds = 0.1234

    expect(toPowerAlarmSettingChanges(settings, params)).toEqual([
      { id: 'id-ALARM_INPUT2_SIREN_ON_MS', value: 123 }
    ])
  })
})
