import {
  applySavedIds,
  buildRegisterInfo,
  buildResidentPayload,
  createResident,
  isPhoneValid,
  isResidentValid,
  residentsSnapshot,
  toResidents,
  unitSummary,
  type Resident,
  type UnitField
} from './helpers'
import type { IResidentInfo } from '@/pages/condominiums/types'

// Bloco é lista (o back grava o valor puro, "A"); Apto é texto livre.
const BLOCO: UnitField = {
  id: 'bloco-id',
  label: 'Bloco',
  isText: false,
  options: [
    { value: 'opt-a', label: 'Bloco A', raw: 'A' },
    { value: 'opt-b', label: 'Bloco B', raw: 'B' }
  ]
}

const APTO: UnitField = {
  id: 'apto-id',
  label: 'Apto',
  isText: true,
  options: []
}

const FIELDS = [BLOCO, APTO]

const resident = (over: Partial<Resident> = {}): Resident => ({
  ...createResident(),
  name: 'MARIA',
  unit: { 'bloco-id': 'opt-a', 'apto-id': '102' },
  ...over
})

describe('buildRegisterInfo', () => {
  it('formata o telefone e guarda o valor cru quando a conta é um número', () => {
    const info = buildRegisterInfo({
      id: 'cad-1',
      wppAccount: { kind: 'Phone', value: '5511999990000' },
      condo: { name: 'Solar', address: 'Rua A, 1', description: '' },
      buildingInfo: [],
      residents: [],
      modulockers: [],
      phone: ''
    } as IResidentInfo)

    expect(info.id).toBe('cad-1')
    expect(info.phone).toBe('11 99999 0000')
    // O valor cru é o que vai no payload quando a conta já é um número.
    expect(info.accountPhone).toBe('5511999990000')
    expect(info.wppKind).toBe('Phone')
    expect(info.condoName).toBe('Solar')
  })

  it('guarda o identificador da conta como veio quando não é um número', () => {
    const info = buildRegisterInfo({
      wppAccount: { kind: 'WppAccount', value: 'conta-comercial' }
    } as IResidentInfo)

    expect(info.phone).toBe('conta-comercial')
    // Não é um número: o telefone do payload virá do que o usuário informar.
    expect(info.accountPhone).toBe('')
    expect(info.wppKind).toBe('WppAccount')
  })

  it('monta os campos da unidade a partir do buildingInfo', () => {
    const [bloco, apto] = buildRegisterInfo({
      buildingInfo: [
        {
          id: 'bloco-id',
          value: 'Bloco',
          values: [{ id: 'opt-a', value: 'A' }]
        },
        { id: 'apto-id', value: 'Apto', type: 'text' }
      ]
    } as IResidentInfo).unitFields

    expect(bloco.isText).toBe(false)
    // O rótulo exibido junta campo + opção; o `raw` é o que vai para o back.
    expect(bloco.options).toEqual([{ value: 'opt-a', label: 'Bloco A', raw: 'A' }])
    expect(apto.isText).toBe(true)
    expect(apto.options).toEqual([])
  })

  it('devolve um cadastro vazio quando ainda não há response', () => {
    expect(buildRegisterInfo(undefined).unitFields).toEqual([])
  })
})

describe('toResidents', () => {
  it('converte o valor puro devolvido pelo back no id da opção', () => {
    const [r] = toResidents(
      [
        {
          id: 'srv-1',
          name: 'JOÃO',
          unit: [{ kindId: 'bloco-id', value: 'A' }]
        }
      ],
      FIELDS
    )

    expect(r.unit['bloco-id']).toBe('opt-a')
    // savedId é o que faz o back atualizar em vez de criar.
    expect(r.savedId).toBe('srv-1')
  })

  it('mantém o texto como veio nos campos do tipo text', () => {
    const [r] = toResidents(
      [{ id: 'srv-1', unit: [{ kindId: 'apto-id', value: '102' }] }],
      FIELDS
    )

    expect(r.unit['apto-id']).toBe('102')
  })

  it('descarta valores que não casam mais com o buildingInfo', () => {
    const [r] = toResidents(
      [
        {
          id: 'srv-1',
          unit: [
            // Opção removida do condomínio e campo que não existe mais.
            { kindId: 'bloco-id', value: 'Z' },
            { kindId: 'antigo-id', value: 'X' }
          ]
        }
      ],
      FIELDS
    )

    expect(r.unit).toEqual({})
  })

  it('deriva a entrega acessível de receiveOnlyOnHandiBoxes', () => {
    const [exclusivo, preferencial] = toResidents(
      [
        { id: '1', isHandi: true, receiveOnlyOnHandiBoxes: true },
        { id: '2', isHandi: true }
      ],
      FIELDS
    )

    expect(exclusivo.accessibleDelivery).toBe('exclusive')
    expect(preferencial.accessibleDelivery).toBe('preferential')
  })

  it('aceita ausência de destinatários', () => {
    expect(toResidents(undefined, FIELDS)).toEqual([])
  })
})

describe('unitSummary', () => {
  it('junta os rótulos na ordem dos campos', () => {
    expect(unitSummary(resident(), FIELDS)).toBe('Bloco A · 102')
  })

  it('omite os campos ainda não preenchidos', () => {
    expect(unitSummary(resident({ unit: { 'apto-id': '102' } }), FIELDS)).toBe(
      '102'
    )
  })
})

describe('isResidentValid', () => {
  it('exige nome e todos os campos da unidade', () => {
    expect(isResidentValid(resident(), FIELDS)).toBe(true)
    expect(isResidentValid(resident({ name: '   ' }), FIELDS)).toBe(false)
    expect(
      isResidentValid(resident({ unit: { 'bloco-id': 'opt-a' } }), FIELDS)
    ).toBe(false)
  })
})

describe('isPhoneValid', () => {
  it('exige ao menos DDD + número', () => {
    expect(isPhoneValid('(11) 99999-0000')).toBe(true)
    expect(isPhoneValid('(11) 9999')).toBe(false)
    expect(isPhoneValid('')).toBe(false)
  })
})

describe('residentsSnapshot', () => {
  it('ignora a ordem em que os campos da unidade foram preenchidos', () => {
    const a = resident({ id: 'local-1', unit: { bloco: 'A', apto: '1' } })
    const b = resident({ id: 'local-1', unit: { apto: '1', bloco: 'A' } })

    expect(residentsSnapshot([a], '')).toBe(residentsSnapshot([b], ''))
  })

  it('ignora a identidade local, que não faz parte do cadastro', () => {
    expect(residentsSnapshot([resident({ id: 'local-1' })], '')).toBe(
      residentsSnapshot([resident({ id: 'local-2' })], '')
    )
  })

  it('acusa alteração no telefone incluído e nos dados do destinatário', () => {
    const base = residentsSnapshot([resident()], '')

    expect(residentsSnapshot([resident()], '11999990000')).not.toBe(base)
    expect(residentsSnapshot([resident({ ifood: true })], '')).not.toBe(base)
  })
})

describe('applySavedIds', () => {
  it('grava nos destinatários criados agora os ids gerados pelo back', () => {
    const [marina, rafael] = applySavedIds(
      [resident({ id: 'local-1' }), resident({ id: 'local-2' })],
      [{ id: 'a11' }, { id: 'b22' }]
    )

    expect(marina.savedId).toBe('a11')
    expect(rafael.savedId).toBe('b22')
    // A identidade local não muda: as chaves da lista continuam as mesmas.
    expect(marina.id).toBe('local-1')
  })

  it('mantém o id de quem já existia e usa a sobra para o novo', () => {
    const [antigo, novo] = applySavedIds(
      [resident({ savedId: 'b22' }), resident()],
      [{ id: 'c33' }, { id: 'b22' }]
    )

    expect(antigo.savedId).toBe('b22')
    expect(novo.savedId).toBe('c33')
  })

  it('deixa o destinatário sem id quando o response não traz nenhum', () => {
    expect(applySavedIds([resident()], undefined)[0].savedId).toBeUndefined()
  })
})

describe('buildResidentPayload', () => {
  it('envia o valor puro da opção, não o id nem o rótulo exibido', () => {
    const { residents } = buildResidentPayload(
      'cad-1',
      '11999990000',
      [resident()],
      FIELDS
    )

    expect(residents[0].unit).toEqual([
      { kindId: 'bloco-id', value: 'A' },
      { kindId: 'apto-id', value: '102' }
    ])
  })

  it('omite o id de quem foi criado agora, para o back criar em vez de atualizar', () => {
    const { residents } = buildResidentPayload(
      'cad-1',
      '11999990000',
      [resident(), resident({ savedId: 'srv-9' })],
      FIELDS
    )

    expect(residents[0].id).toBeUndefined()
    expect(residents[1].id).toBe('srv-9')
  })

  it('omite o id do cadastro quando o response ainda não trouxe um', () => {
    expect(buildResidentPayload('', '11999990000', [], FIELDS).id).toBeUndefined()
  })

  it('normaliza o telefone para E.164 acrescentando o DDI quando falta', () => {
    const semDdi = buildResidentPayload('', '(11) 99999-0000', [], FIELDS)
    const comDdi = buildResidentPayload('', '+55 11 99999-0000', [], FIELDS)

    expect(semDdi.phone).toBe('+5511999990000')
    expect(comDdi.phone).toBe('+5511999990000')
  })

  it('devolve telefone vazio quando não há número', () => {
    expect(buildResidentPayload('', '', [], FIELDS).phone).toBe('')
  })

  it('descarta campos da unidade sem valor', () => {
    const { residents } = buildResidentPayload(
      '',
      '11999990000',
      [resident({ unit: { 'bloco-id': 'opt-a' } })],
      FIELDS
    )

    expect(residents[0].unit).toEqual([{ kindId: 'bloco-id', value: 'A' }])
  })

  it('traduz a entrega acessível para receiveOnlyOnHandiBoxes', () => {
    const { residents } = buildResidentPayload(
      '',
      '11999990000',
      [
        resident({ pcd: true, accessibleDelivery: 'exclusive' }),
        resident({ pcd: true, accessibleDelivery: 'preferential' })
      ],
      FIELDS
    )

    expect(residents[0].receiveOnlyOnHandiBoxes).toBe(true)
    expect(residents[1].receiveOnlyOnHandiBoxes).toBe(false)
  })

  it('remove espaços em volta do nome', () => {
    const { residents } = buildResidentPayload(
      '',
      '11999990000',
      [resident({ name: '  MARIA  ' })],
      FIELDS
    )

    expect(residents[0].name).toBe('MARIA')
  })
})
