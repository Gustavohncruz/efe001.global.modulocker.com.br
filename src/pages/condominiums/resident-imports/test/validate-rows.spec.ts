import { validateRow } from '../helpers/validate-rows'

const row = (over: Partial<Parameters<typeof validateRow>[0]> = {}) => ({
  phone: '5511999990000',
  name: 'FULANO',
  units: [{ kindId: 'bloco-id', value: 'A' }],
  ...over
})

describe('validateRow', () => {
  it('aceita a linha completa', () => {
    expect(validateRow(row())).toEqual([])
  })

  it('recusa telefone fora do E.164', () => {
    expect(validateRow(row({ phone: '999' }))).toContain('Telefone inválido')
  })

  it('recusa nome curto e nome longo', () => {
    expect(validateRow(row({ name: 'A' }))).toContain(
      'O nome deve ter entre 2 e 80 caracteres'
    )
    expect(validateRow(row({ name: 'A'.repeat(81) }))).toContain(
      'O nome deve ter entre 2 e 80 caracteres'
    )
  })

  it('exige ao menos um complemento e no máximo seis', () => {
    expect(validateRow(row({ units: [] }))).toContain(
      'Informe ao menos um complemento'
    )

    const sete = Array.from({ length: 7 }, (_, index) => ({
      kindId: `kind-${index}`,
      value: String(index)
    }))

    expect(validateRow(row({ units: sete }))).toContain(
      'A unidade deve ter no máximo 6 níveis'
    )
  })
})
