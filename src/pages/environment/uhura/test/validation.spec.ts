import { confirmState, parseActionRequest } from '../helpers'

const parse = (query: string) => parseActionRequest(new URLSearchParams(query))

describe('parseActionRequest', () => {
  it('aceita uma ação bem formada', () => {
    expect(
      parse(
        'tipo=parking-reprocessar&station=ews003&domain=a.b&group=ews003&ids=x,y'
      )
    ).toEqual({
      ok: true,
      req: {
        kind: 'parking-reprocessar',
        station: 'ews003',
        domain: 'a.b',
        group: 'ews003',
        ids: ['x', 'y'],
        all: false,
        id: null
      }
    })
  })

  it('recusa ação desconhecida, inclusive o restart que não existe aqui', () => {
    expect(parse('tipo=station-reiniciar&station=ews003')).toEqual({
      ok: false,
      message: 'Ação desconhecida.'
    })
  })

  it('recusa station e nomes inválidos', () => {
    expect(parse('tipo=relay-pausar&station=EWS')).toMatchObject({ ok: false })
    expect(
      parse('tipo=fila-esvaziar&station=ews003&domain=A&group=g')
    ).toMatchObject({ ok: false, message: 'Domínio ou grupo inválido.' })
  })

  it('seleção: ids ou todas, um dos dois', () => {
    expect(parse('tipo=outbox-republicar&station=ews003')).toMatchObject({
      ok: false
    })
    expect(
      parse('tipo=outbox-republicar&station=ews003&ids=1&all=true')
    ).toMatchObject({ ok: false })
    expect(
      parse('tipo=outbox-republicar&station=ews003&ids=abc')
    ).toMatchObject({ ok: false, message: 'Id de outbox inválido.' })
  })

  it('descarte do outbox precisa da linha', () => {
    expect(parse('tipo=outbox-descartar&station=ews003')).toMatchObject({
      ok: false
    })
    expect(parse('tipo=outbox-descartar&station=ews003&id=7')).toMatchObject({
      ok: true,
      req: { id: 7 }
    })
  })
})

describe('confirmState', () => {
  it('motivo curto não libera', () => {
    expect(confirmState('ok', '', null).ready).toBe(false)
  })

  it('motivo bom libera', () => {
    expect(confirmState('broker voltou', '', null)).toEqual({
      ready: true,
      hint: 'Pronto para confirmar.'
    })
  })

  it('esvaziar exige o nome exato da fila', () => {
    expect(confirmState('fila velha', 'uhura.a.g', 'uhura.a.g.q').ready).toBe(
      false
    )
    expect(
      confirmState('fila velha', ' uhura.a.g.q ', 'uhura.a.g.q').ready
    ).toBe(true)
  })
})
