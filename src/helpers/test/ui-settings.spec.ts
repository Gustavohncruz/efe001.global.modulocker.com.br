import {
  toUiSettings,
  toUiSettingsPayload,
  uiSettingsSchema,
  withUiSettingsDefaults
} from '../ui-settings'
import type { UiSettingsGroup } from '@/constants/ui-settings'

const groups: UiSettingsGroup[] = [
  {
    key: 'deliveryList',
    label: 'Lista de entregas',
    defaults: { pageSize: 20, compact: false },
    fields: [
      { name: 'pageSize', label: 'Itens por página', type: 'number', min: 1 },
      { name: 'compact', label: 'Compacta', type: 'boolean' }
    ]
  }
]

describe('ui-settings', () => {
  it('descarta o que não é objeto de grupos', () => {
    expect(toUiSettings(null)).toEqual({})
    expect(toUiSettings([])).toEqual({})
    expect(toUiSettings({ a: { x: 1 }, b: 'x', c: [1] })).toEqual({
      a: { x: 1 }
    })
  })

  it('preenche os padrões do catálogo por baixo do que veio', () => {
    expect(
      withUiSettingsDefaults({ deliveryList: { pageSize: 50 }, outro: { y: 1 } }, groups)
    ).toEqual({ deliveryList: { pageSize: 50, compact: false } })
  })

  it('manda null quando nenhum grupo foi definido', () => {
    expect(toUiSettingsPayload({})).toBeNull()
    expect(toUiSettingsPayload({ a: { x: 1 } })).toEqual({ a: { x: 1 } })
  })

  it('valida só os grupos definidos', async () => {
    const schema = uiSettingsSchema(groups)

    await expect(schema.validate({})).resolves.toBeDefined()
    await expect(
      schema.validate({ deliveryList: { pageSize: 0, compact: true } })
    ).rejects.toThrow()
    await expect(
      schema.validate({ deliveryList: { pageSize: 10, compact: true } })
    ).resolves.toBeDefined()
  })
})
