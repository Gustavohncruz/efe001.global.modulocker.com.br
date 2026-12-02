import { buildContractFormData } from '../helpers/build-form-data'
import type { IContractPayload } from '../../types'

const payload = (overrides: Partial<IContractPayload> = {}): IContractPayload => ({
  startAt: '2026-01-10',
  monthsDuration: 12,
  freeTrial: false,
  price: 150000,
  dueDay: 5,
  interestPercentage: 1,
  finePercentage: 2,
  obs: 'MODULOCKER 16 PORTAS',
  code: '000123000456',
  adjustmentIndex: 'IPCA',
  autoRenew: false,
  signedContract: false,
  condominium: 'a3f1c2d4-0000-4000-8000-000000000001/Edifício Alfa',
  ...overrides
})

const entries = (form: FormData) => Object.fromEntries(form.entries())

describe('buildContractFormData', () => {
  it('deve separar o condominium em condoId e condoName', () => {
    const result = entries(buildContractFormData(payload()))

    expect(result.condoId).toBe('a3f1c2d4-0000-4000-8000-000000000001')
    expect(result.condoName).toBe('Edifício Alfa')
    expect(result.condominium).toBeUndefined()
  })

  it('deve omitir o endAt, calculado no backend a partir de startAt e duração', () => {
    const result = entries(buildContractFormData(payload({ endAt: '2027-01-10' })))

    expect(result.endAt).toBeUndefined()
  })

  it('deve omitir as datas do período de teste quando freeTrial está desligado', () => {
    const result = entries(
      buildContractFormData(
        payload({
          freeTrial: false,
          freeTrialStartAt: '2026-01-10',
          freeTrialFinishAt: '2026-02-10'
        })
      )
    )

    expect(result.freeTrialStartAt).toBeUndefined()
    expect(result.freeTrialFinishAt).toBeUndefined()
  })

  it('deve enviar as datas do período de teste quando freeTrial está ligado', () => {
    const result = entries(
      buildContractFormData(
        payload({
          freeTrial: true,
          freeTrialStartAt: '2026-01-10',
          freeTrialFinishAt: '2026-02-10'
        })
      )
    )

    expect(result.freeTrialStartAt).toBeDefined()
    expect(result.freeTrialFinishAt).toBeDefined()
  })

  it('deve omitir ownerId e payerId vazios, que o @IsUUID do backend rejeitaria', () => {
    const result = entries(
      buildContractFormData(
        payload({ ownerId: undefined, payerId: undefined })
      )
    )

    expect(result.ownerId).toBeUndefined()
    expect(result.payerId).toBeUndefined()
  })

  it('deve enviar ownerId e payerId quando a edição os define', () => {
    const result = entries(
      buildContractFormData(
        payload({
          ownerId: 'b4e2d3f5-0000-4000-8000-000000000002',
          payerId: 'c5f3e4a6-0000-4000-8000-000000000003'
        })
      )
    )

    expect(result.ownerId).toBe('b4e2d3f5-0000-4000-8000-000000000002')
    expect(result.payerId).toBe('c5f3e4a6-0000-4000-8000-000000000003')
  })

  it('deve anexar os arquivos quando eles vêm no payload', () => {
    const file = new File(['conteudo'], 'contrato.pdf', {
      type: 'application/pdf'
    })

    const form = buildContractFormData(payload({ attachments: [file] }))

    expect(form.getAll('attachments')).toHaveLength(1)
  })

  it('não deve anexar nada quando a lista de arquivos está vazia', () => {
    const form = buildContractFormData(payload({ attachments: [] }))

    expect(form.getAll('attachments')).toHaveLength(0)
  })
})
