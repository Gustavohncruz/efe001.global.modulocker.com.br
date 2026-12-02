import { contagemDeModems, contagemPorOnline } from './helpers'
import type { IModem } from '@/pages/network-devices/types'

const modem = (online: boolean) =>
  ({ presence: { online } }) as unknown as IModem

describe('contagemPorOnline', () => {
  it('deriva o offline do total', () => {
    expect(contagemPorOnline(10, 7)).toEqual({
      total: 10,
      online: 7,
      offline: 3
    })
  })

  it('não devolve offline negativo', () => {
    expect(contagemPorOnline(5, 6)?.offline).toBe(0)
  })

  it('fica indefinida sem total ou sem online', () => {
    expect(contagemPorOnline(undefined, 3)).toBeUndefined()
    expect(contagemPorOnline(3, null)).toBeUndefined()
  })
})

describe('contagemDeModems', () => {
  it('conta os modems online da frota', () => {
    expect(
      contagemDeModems([modem(true), modem(false), modem(true)], 3)
    ).toEqual({
      contagem: { total: 3, online: 2, offline: 1 },
      parcial: false
    })
  })

  it('marca a contagem como parcial quando a frota passa do carregado', () => {
    expect(contagemDeModems([modem(true)], 2).parcial).toBe(true)
  })

  it('fica indefinida antes da resposta', () => {
    expect(contagemDeModems(undefined, undefined)).toEqual({
      contagem: undefined,
      parcial: false
    })
  })
})
