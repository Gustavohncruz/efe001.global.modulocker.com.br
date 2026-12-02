import { filtrarChips, resumoChips } from './helpers'
import type { SimChip } from '@/pages/dashboard/types'

const chip = (over: Partial<SimChip>): SimChip => ({
  serialNumber: 'SN',
  description: null,
  ownerId: null,
  iccid: '8955068035700403135' + (over.serialNumber ?? '0').slice(-1),
  phoneNumber: null,
  carrier: null,
  carrierAgent: null,
  technology: null,
  planoMb: 1024,
  consumoMb: 10,
  consumoDiaMb: null,
  consumoPercentual: null,
  saldoMb: 500,
  situacao: 'ATIVO',
  trafego: 'Ativo',
  onOff: 'online',
  ultimoEvento: null,
  fetchedAt: '2026-09-17T00:00:00.000Z',
  emAlerta: false,
  semDadoVeye: false,
  ...over
})

const parque: SimChip[] = [
  chip({ serialNumber: 'A', emAlerta: true, saldoMb: 10, consumoPercentual: 99 }),
  chip({ serialNumber: 'B', onOff: 'Offline', trafego: 'Bloqueado' }),
  chip({ serialNumber: 'C', onOff: 'Estoque' }),
  chip({ serialNumber: 'D', consumoPercentual: 85 }),
  chip({ serialNumber: 'E', semDadoVeye: true, onOff: null, saldoMb: null })
]

describe('resumoChips', () => {

  it('conta cada recorte da mesma lista que a tabela mostra', () => {
    expect(resumoChips(parque)).toEqual({
      todos: 5,
      alerta: 1,
      acima80: 2,
      bloqueados: 1,
      online: 2,
      offline: 1,
      estoque: 1,
      semDado: 1
    })
  })

  it('zera todos os recortes sem chip monitorado', () => {
    expect(resumoChips([])).toEqual({
      todos: 0,
      alerta: 0,
      acima80: 0,
      bloqueados: 0,
      online: 0,
      offline: 0,
      estoque: 0,
      semDado: 0
    })
  })
})

describe('filtrarChips', () => {

  it('devolve a lista inteira no recorte de todos', () => {
    expect(filtrarChips(parque, 'todos')).toHaveLength(5)
  })

  it('separa o chip em alerta', () => {
    expect(filtrarChips(parque, 'alerta').map((c) => c.serialNumber)).toEqual(['A'])
  })

  it('reconhece o estado da operadora sem depender da caixa do texto', () => {
    expect(filtrarChips(parque, 'offline').map((c) => c.serialNumber)).toEqual(['B'])
    expect(filtrarChips(parque, 'estoque').map((c) => c.serialNumber)).toEqual(['C'])
    expect(filtrarChips(parque, 'bloqueados').map((c) => c.serialNumber)).toEqual(['B'])
  })

  it('trata chip sem leitura da operadora como recorte próprio', () => {
    expect(filtrarChips(parque, 'semDado').map((c) => c.serialNumber)).toEqual(['E'])
  })
})
