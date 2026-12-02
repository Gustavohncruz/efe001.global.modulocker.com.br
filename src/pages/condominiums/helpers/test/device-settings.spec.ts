import {
  changedDeviceSettings,
  SECRET_MASK,
  toDeviceSettingsForm,
  validateDeviceSettings
} from '../device-settings'
import type { ICondoDeviceSetting } from '../../types'

const setting = (
  overrides: Partial<ICondoDeviceSetting>
): ICondoDeviceSetting => ({
  id: 'id',
  key: 'KEY',
  value: '',
  type: 'Text',
  description: '',
  code: '',
  frontendEditable: true,
  ...overrides
})

const settings = [
  setting({
    id: 's-volume',
    key: 'MEDIA_VOLUME',
    value: 95,
    type: 'Number',
    code: 'P020',
    description: 'Volume'
  }),
  setting({
    id: 's-argus',
    key: 'ARGUS_ENABLED',
    value: true,
    type: 'Boolean',
    code: 'P010'
  }),
  setting({
    id: 's-password',
    key: 'DELIVERY_PASSWORD',
    value: `ab${SECRET_MASK}wxyz`,
    code: 'P030'
  }),
  setting({
    id: 's-aes',
    key: 'AES_KEY',
    value: `ab${SECRET_MASK}wxyz`,
    code: 'P040',
    frontendEditable: false
  })
]

const { list, initialValues, settingByKey } = toDeviceSettingsForm(settings)

describe('toDeviceSettingsForm', () => {
  it('ordena pelo código e marca as não editáveis como somente leitura', () => {
    expect(list.map((item) => [item.key, item.readOnly])).toEqual([
      ['ARGUS_ENABLED', false],
      ['MEDIA_VOLUME', false],
      ['DELIVERY_PASSWORD', false],
      ['AES_KEY', true]
    ])
  })

  it('compõe a descrição com o código e normaliza o tipo', () => {
    expect(list[1]).toMatchObject({
      description: 'P020 — Volume',
      type: 'number'
    })
  })

  it('aceita a resposta sem configurações', () => {
    expect(toDeviceSettingsForm(undefined).list).toEqual([])
  })
})

describe('validateDeviceSettings', () => {
  it('não acusa nada sem alteração', () => {
    expect(validateDeviceSettings(settingByKey, initialValues)).toEqual({})
  })

  it('acusa número vazio ou inválido', () => {
    expect(validateDeviceSettings(settingByKey, { MEDIA_VOLUME: '' })).toEqual({
      MEDIA_VOLUME: 'Informe um número.'
    })
    expect(
      validateDeviceSettings(settingByKey, { MEDIA_VOLUME: '9a' })
    ).toEqual({ MEDIA_VOLUME: 'Informe um número.' })
  })

  it('acusa o segredo editado sem apagar a máscara', () => {
    expect(
      validateDeviceSettings(settingByKey, {
        DELIVERY_PASSWORD: `ab${SECRET_MASK}wxyz1`
      })
    ).toEqual({
      DELIVERY_PASSWORD: 'Apague o valor mascarado e digite o novo valor.'
    })
  })

  it('aceita o segredo apagado, que tira a restrição', () => {
    expect(
      validateDeviceSettings(settingByKey, { DELIVERY_PASSWORD: '' })
    ).toEqual({})
  })

  it('ignora a configuração somente leitura', () => {
    expect(
      validateDeviceSettings(settingByKey, { AES_KEY: `x${SECRET_MASK}` })
    ).toEqual({})
  })
})

describe('changedDeviceSettings', () => {
  it('envia só o que mudou, comparando em texto', () => {
    expect(
      changedDeviceSettings(settingByKey, {
        ...initialValues,
        MEDIA_VOLUME: '95',
        ARGUS_ENABLED: false,
        DELIVERY_PASSWORD: 'nova'
      })
    ).toEqual([
      { id: 's-argus', value: false },
      { id: 's-password', value: 'nova' }
    ])
  })

  it('não envia valor inválido nem configuração somente leitura', () => {
    expect(
      changedDeviceSettings(settingByKey, {
        MEDIA_VOLUME: 'abc',
        DELIVERY_PASSWORD: `ab${SECRET_MASK}wxyz1`,
        AES_KEY: 'outra'
      })
    ).toEqual([])
  })
})
