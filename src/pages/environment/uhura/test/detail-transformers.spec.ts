import {
  parkingCount,
  parkingCountTone,
  parkingShown,
  stationCount,
  stationCountTone,
  stationEmptyText
} from '../helpers'

describe('parking', () => {
  it('contagem com e sem seleção', () => {
    expect(parkingCount(12, 0)).toBe('12 mensagens')
    expect(parkingCount(1, 1)).toBe('1 mensagem · 1 selecionada')
    expect(parkingCount(1240, 3)).toBe('1.240 mensagens · 3 selecionadas')
  })

  it('tom: com mensagem é perigo, vazio é ok', () => {
    expect(parkingCountTone(2)).toBe('danger')
    expect(parkingCountTone(0)).toBe('ok')
  })

  it('sem contagem (erro ou lendo) não vira "0 mensagens" verde', () => {
    expect(parkingCount(null, 0)).toBe('contagem indisponível')
    expect(parkingCountTone(null)).toBe('neutral')
  })

  it('lista parcial diz quanto mostra', () => {
    expect(parkingShown(50, 120)).toBe('mostrando 50 de 120')
    expect(parkingShown(7, 7)).toBe('7 na lista')
  })
})

describe('station', () => {
  it('pendentes ou overview sem resposta', () => {
    expect(stationCount(null)).toBe('overview sem resposta')
    expect(stationCount(1)).toBe('1 pendente no outbox')
    expect(stationCount(4)).toBe('4 pendentes no outbox')
  })

  it('tom por pendência', () => {
    expect(stationCountTone(3)).toBe('danger')
    expect(stationCountTone(0)).toBe('ok')
    expect(stationCountTone(null)).toBe('neutral')
  })

  it('vazio conforme a station respondeu', () => {
    expect(stationEmptyText(true)).toBe('Nada parado aqui — outbox vazio.')
    expect(stationEmptyText(false)).toBe('Sem dados: a station não respondeu.')
  })
})
