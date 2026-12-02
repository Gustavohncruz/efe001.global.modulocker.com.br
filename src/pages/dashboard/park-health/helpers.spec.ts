import dayjs from 'dayjs'
import {
  compararVersoes,
  frescorWpp,
  inventarioContem,
  normalizarBusca,
  parqueAtrasado,
  temBridgeOffline,
  versaoAtrasada,
  versaoMaisRecente
} from './helpers'
import { ParkConnection, ParkHealthState } from './types'
import type {
  ParkHealthDevice,
  ParkHealthSummary,
  ParkInventoryItem
} from './types'

/** Device mínimo — os testes sobrescrevem só o que a regra olha. */
const device = (patch: Partial<ParkHealthDevice>): ParkHealthDevice =>
  ({
    serialNumber: 'MDL-1',
    estado: ParkHealthState.ok,
    bridgesTotal: 4,
    bridgesOnline: 4,
    bridgesOffline: 0,
    ...patch
  }) as ParkHealthDevice

/**
 * Distribuição real do parque, na ordem em que o backend devolve (por
 * frequência, não por número) — é justamente essa ordem que induzia o erro de
 * tratar a versão mais comum como a mais recente.
 */
const VERSOES_REAIS = [
  { versao: '0.10.3.1', total: 148 },
  { versao: '0.10.4.0', total: 42 },
  { versao: '0.10.3.3', total: 33 },
  { versao: '0.7.2.25', total: 23 },
  { versao: '0.10.3.9', total: 22 },
  { versao: '0.9.0.12', total: 16 },
  { versao: '0.10.3.6', total: 5 },
  { versao: '0.9.2.2', total: 2 },
  { versao: '0.10.3.2', total: 1 },
  { versao: '0.6.1.6', total: 1 },
  { versao: '0.10.2.21', total: 1 }
]

describe('temBridgeOffline', () => {
  it('recorta quem tem bridge fora — parcial ou total', () => {
    expect(
      temBridgeOffline(
        device({
          estado: ParkHealthState.bridgeParcial,
          bridgesOnline: 3,
          bridgesOffline: 1
        })
      )
    ).toBe(true)

    expect(
      temBridgeOffline(
        device({
          estado: ParkHealthState.todasBridgesOffline,
          bridgesOnline: 0,
          bridgesOffline: 4
        })
      )
    ).toBe(true)
  })

  it('deixa de fora quem não lista bridge alguma', () => {
    // Controladora muda e device sem resposta entram em `/issues/bridges`, mas
    // não são contados por `modulockersComOffline` — é essa diferença que fazia
    // o card mostrar 1 e a listagem 5.
    expect(
      temBridgeOffline(
        device({
          estado: ParkHealthState.controladoraMuda,
          bridgesTotal: 0,
          bridgesOnline: 0,
          bridgesOffline: 0
        })
      )
    ).toBe(false)

    expect(
      temBridgeOffline(
        device({
          estado: ParkHealthState.semResposta,
          bridgesTotal: 0,
          bridgesOnline: 0,
          bridgesOffline: 0
        })
      )
    ).toBe(false)
  })

  it('não recorta modulocker saudável', () => {
    expect(temBridgeOffline(device({}))).toBe(false)
  })
})

describe('compararVersoes', () => {
  it('compara numericamente, não lexicograficamente', () => {
    // O erro clássico: '0.9' > '0.10' em ordenação de string.
    expect(compararVersoes('0.10.0.0', '0.9.0.0')).toBe(1)
    expect(compararVersoes('0.10.2.21', '0.10.3.1')).toBe(-1)
    expect(compararVersoes('0.7.2.25', '0.10.3.1')).toBe(-1)
  })

  it('trata versões de tamanhos diferentes', () => {
    expect(compararVersoes('0.10', '0.10.0.0')).toBe(0)
    expect(compararVersoes('0.10.1', '0.10')).toBe(1)
  })

  it('considera versões iguais', () => {
    expect(compararVersoes('0.10.3.1', '0.10.3.1')).toBe(0)
  })
})

describe('versaoMaisRecente', () => {
  it('escolhe a maior versão, não a mais frequente', () => {
    expect(versaoMaisRecente(VERSOES_REAIS)).toBe('0.10.4.0')
  })

  it('devolve vazio sem versões', () => {
    expect(versaoMaisRecente([])).toBe('')
  })
})

describe('versaoAtrasada', () => {
  it('não marca a versão mais recente', () => {
    expect(versaoAtrasada('0.10.4.0', VERSOES_REAIS)).toBe(false)
  })

  it('não marca a versão mais frequente, que está na linha atual', () => {
    // Regressão: a implementação anterior comparava com `versoes[0]` (a mais
    // frequente) e marcava a 0.10.4.0 — mais nova — como atrasada.
    expect(versaoAtrasada('0.10.3.1', VERSOES_REAIS)).toBe(false)
  })

  it('não marca diferença de build dentro da mesma linha', () => {
    expect(versaoAtrasada('0.10.2.21', VERSOES_REAIS)).toBe(false)
    expect(versaoAtrasada('0.10.3.9', VERSOES_REAIS)).toBe(false)
  })

  it('marca linhas anteriores', () => {
    expect(versaoAtrasada('0.9.0.12', VERSOES_REAIS)).toBe(true)
    expect(versaoAtrasada('0.9.2.2', VERSOES_REAIS)).toBe(true)
    expect(versaoAtrasada('0.7.2.25', VERSOES_REAIS)).toBe(true)
    expect(versaoAtrasada('0.6.1.6', VERSOES_REAIS)).toBe(true)
  })

  it('marca 42 dos devices que reportam versão', () => {
    const atrasados = VERSOES_REAIS.filter(({ versao }) =>
      versaoAtrasada(versao, VERSOES_REAIS)
    ).reduce((acc, { total }) => acc + total, 0)

    expect(atrasados).toBe(42)
  })

  it('não marca nada quando não há versões', () => {
    expect(versaoAtrasada('0.10.3.1', [])).toBe(false)
  })
})

describe('parqueAtrasado', () => {
  /** Summary mínimo — os testes sobrescrevem só o que a regra olha. */
  const summary = (patch: Partial<ParkHealthSummary>): ParkHealthSummary =>
    ({
      computedAt: dayjs().toISOString(),
      stale: false,
      polling: { naoResponderam: 0, janelaMinutos: 15 },
      ...patch
    }) as ParkHealthSummary

  it('não avisa quando o snapshot é recente, mesmo com a flag ligada', () => {
    expect(
      parqueAtrasado(
        summary({ stale: true, computedAt: dayjs().toISOString() })
      )
    ).toBe(false)
  })

  it('avisa quando o snapshot passou da janela de polling', () => {
    expect(
      parqueAtrasado(
        summary({
          stale: true,
          computedAt: dayjs().subtract(20, 'minute').toISOString()
        })
      )
    ).toBe(true)
  })

  it('usa o teto padrão quando o backend não manda a janela', () => {
    const semJanela = {
      ...summary({ computedAt: dayjs().subtract(20, 'minute').toISOString() }),
      polling: undefined
    } as unknown as ParkHealthSummary

    expect(parqueAtrasado(semJanela)).toBe(true)
  })

  it('cai na flag do backend quando computedAt não é utilizável', () => {
    expect(parqueAtrasado(summary({ computedAt: '', stale: true }))).toBe(true)
    expect(parqueAtrasado(summary({ computedAt: '', stale: false }))).toBe(
      false
    )
  })

  it('ignora valor não booleano vindo do JSON', () => {
    const flagTexto = summary({
      computedAt: ''
    }) as unknown as Record<string, unknown>
    flagTexto.stale = 'false'

    expect(parqueAtrasado(flagTexto as unknown as ParkHealthSummary)).toBe(
      false
    )
  })

  it('não avisa sem summary', () => {
    expect(parqueAtrasado(undefined)).toBe(false)
  })
})

describe('inventarioContem', () => {
  const item: ParkInventoryItem = {
    serialNumber: 'MDL-42',
    description: 'Condomínio São João',
    versao: '3.2.1',
    conexao: ParkConnection.wifi,
    operadora: 'Vivo',
    sinalDbm: null,
    estado: ParkHealthState.ok,
    statusAt: null
  }

  const busca = (texto: string) => inventarioContem(item, normalizarBusca(texto))

  it('ignora acentos e caixa', () => {
    expect(busca('SAO JOAO')).toBe(true)
  })

  it('compara o rótulo exibido da conexão, não o valor cru', () => {
    expect(busca('WiFi')).toBe(true)
    expect(
      inventarioContem(
        { ...item, conexao: 'semResposta' as ParkConnection },
        normalizarBusca('sem resposta')
      )
    ).toBe(true)
  })

  it('busca pela operadora', () => {
    expect(busca('vivo')).toBe(true)
  })

  it('não casa campos ausentes', () => {
    expect(
      inventarioContem({ ...item, operadora: null }, normalizarBusca('vivo'))
    ).toBe(false)
  })
})

describe('frescorWpp', () => {
  const agora = dayjs('2026-10-20T12:00:00Z')
  const base = {
    lastRunAt: '2026-10-20T11:59:00Z',
    projectedUntil: '2026-10-20T11:58:00Z',
    lagSeconds: 120,
    backfillDone: true
  }

  it('não mostra nada sem frescor', () => {
    expect(frescorWpp(undefined, agora)).toEqual({ alerta: false })
  })

  it('mostra até quando há dados quando a projeção está em dia', () => {
    expect(frescorWpp(base, agora)).toEqual({
      texto: `dados até ${dayjs(base.projectedUntil).format('DD/MM HH:mm')}`,
      alerta: false
    })
  })

  it('não alerta por lag alto quando a projeção segue rodando', () => {
    expect(
      frescorWpp(
        { ...base, projectedUntil: '2026-10-20T08:00:00Z', lagSeconds: 14400 },
        agora
      ).alerta
    ).toBe(false)
  })

  it('alerta durante a carga inicial', () => {
    expect(frescorWpp({ ...base, backfillDone: false }, agora)).toEqual({
      texto: 'carga inicial em andamento',
      alerta: true
    })
  })

  it('alerta quando o último tick passou do limite', () => {
    const resultado = frescorWpp(
      { ...base, lastRunAt: '2026-10-20T11:45:00Z' },
      agora
    )

    expect(resultado.alerta).toBe(true)
    expect(resultado.texto).toMatch(/^projeção parada/)
  })

  it('alerta quando não há execução registrada', () => {
    expect(frescorWpp({ ...base, lastRunAt: null }, agora)).toEqual({
      texto: 'projeção sem execução registrada',
      alerta: true
    })
  })
})
