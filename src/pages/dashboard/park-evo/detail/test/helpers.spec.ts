import {
  notas,
  numero,
  rotuloDaLeitura,
  rotuloDoBox,
  simNao,
  tomDeEstado
} from '../helpers'

describe('helpers do detalhe do Modulocker', () => {
  it('numero formata em pt-BR e usa traço no vazio', () => {
    expect(numero(1234)).toBe('1.234')
    expect(numero(0)).toBe('0')
    expect(numero(null)).toBe('-')
    expect(numero(undefined)).toBe('-')
  })

  it('simNao escolhe o texto pela leitura e usa traço sem leitura', () => {
    expect(simNao(true, 'Conectado', 'Desconectado')).toBe('Conectado')
    expect(simNao(false, 'Conectado', 'Desconectado')).toBe('Desconectado')
    expect(simNao(null, 'Conectado', 'Desconectado')).toBe('-')
  })

  it('tomDeEstado: problema vence, ausente é neutro, presente é ok', () => {
    expect(tomDeEstado(false, true, 'critico')).toBe('critico')
    expect(tomDeEstado(true, true, 'atencao')).toBe('atencao')
    expect(tomDeEstado(undefined, false, 'critico')).toBe('neutro')
    expect(tomDeEstado(true, false, 'critico')).toBe('ok')
  })

  it('rotuloDoBox mostra a tag só quando o número difere dela', () => {
    expect(rotuloDoBox({ numero: null, tag: 7 })).toBe('Box 7')
    expect(rotuloDoBox({ numero: 7, tag: 7 })).toBe('Box 7')
    expect(rotuloDoBox({ numero: 3, tag: 7 })).toBe('Box 3 (tag 7)')
  })

  it('notas junta as linhas presentes e devolve undefined sem nenhuma', () => {
    expect(notas(['SDK 30', null, 'build de 2024'])).toBe(
      'SDK 30 · build de 2024'
    )
    expect(notas([null, undefined, ''])).toBeUndefined()
  })

  it('rotuloDaLeitura traz dia, mês e hora, e undefined sem leitura', () => {
    const rotulo = rotuloDaLeitura('2026-10-14T13:05:00')
    expect(rotulo).toMatch(/^leitura de 14\/10,? 13:05$/)
    expect(rotuloDaLeitura(undefined)).toBeUndefined()
  })
})
