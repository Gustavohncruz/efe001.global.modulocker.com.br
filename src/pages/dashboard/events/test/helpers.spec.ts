import type { IEventsResponse } from '../../types'
import {
  faixaDe,
  filtrarPorFaixa,
  formatarDuracao,
  horasSemComunicacao,
  rankingCondominios,
  rankingRecorrentes,
  resumirOffline,
} from '../helpers'

const AGORA = new Date('2026-07-31T12:00:00.000Z')

const evento = (parcial: Partial<IEventsResponse>): IEventsResponse => ({
  address: '',
  condo: '',
  dataType: 'offline',
  eventsCount: 1,
  installDate: '',
  installTime: 0,
  local: '',
  mlId: 1,
  mlSn: 'SN-1',
  position: '',
  status: '',
  throubleSince: '',
  ...parcial,
})

/** Horas antes de AGORA, no formato que o backend devolve. */
const desdeHa = (horas: number): string =>
  new Date(AGORA.getTime() - horas * 3600_000).toISOString()

describe('horasSemComunicacao', () => {
  it('conta as horas desde throubleSince', () => {
    expect(
      horasSemComunicacao(evento({ throubleSince: desdeHa(30) }), AGORA),
    ).toBeCloseTo(30)
  })

  it('devolve null sem data — não é o mesmo que "caiu agora"', () => {
    expect(horasSemComunicacao(evento({ throubleSince: '' }), AGORA)).toBeNull()
    expect(
      horasSemComunicacao(evento({ throubleSince: 'quinta' }), AGORA),
    ).toBeNull()
  })

  it('trata data no futuro como zero, sem devolver negativo', () => {
    expect(
      horasSemComunicacao(evento({ throubleSince: desdeHa(-5) }), AGORA),
    ).toBe(0)
  })
})

describe('faixaDe', () => {
  it('usa o limite inferior de cada faixa', () => {
    expect(faixaDe(0)).toBe('ate24h')
    expect(faixaDe(23.9)).toBe('ate24h')
    expect(faixaDe(24)).toBe('de1a3d')
    expect(faixaDe(72)).toBe('de3a7d')
    expect(faixaDe(168)).toBe('de7a30d')
    expect(faixaDe(720)).toBe('mais30d')
  })
})

describe('formatarDuracao', () => {
  it('escolhe a unidade pelo tamanho', () => {
    expect(formatarDuracao(0.5)).toBe('menos de 1h')
    expect(formatarDuracao(18)).toBe('18h')
    expect(formatarDuracao(52)).toBe('2d 4h')
    expect(formatarDuracao(48)).toBe('2d')
    expect(formatarDuracao(1080)).toBe('45d')
  })
})

describe('resumirOffline', () => {
  const eventos = [
    evento({ mlSn: 'A', throubleSince: desdeHa(2) }),
    evento({ mlSn: 'B', throubleSince: desdeHa(40) }),
    evento({ mlSn: 'C', throubleSince: desdeHa(100) }),
    evento({ mlSn: 'D', throubleSince: desdeHa(400) }),
    evento({ mlSn: 'E', throubleSince: desdeHa(2000) }),
    evento({ mlSn: 'F', throubleSince: '' }),
  ]

  it('distribui nas faixas e conta o total incluindo quem não tem data', () => {
    const resumo = resumirOffline(eventos, AGORA)

    expect(resumo.total).toBe(6)
    expect(resumo.semData).toBe(1)
    expect(resumo.porFaixa).toEqual({
      ate24h: 1,
      de1a3d: 1,
      de3a7d: 1,
      de7a30d: 1,
      mais30d: 1,
    })
  })

  it('a mediana ignora quem não tem data', () => {
    // Sem F: 2, 40, 100, 400, 2000 -> mediana 100.
    expect(resumirOffline(eventos, AGORA).medianaHoras).toBeCloseTo(100)
  })

  it('aponta o pior caso com o equipamento', () => {
    const resumo = resumirOffline(eventos, AGORA)

    expect(resumo.pior?.evento.mlSn).toBe('E')
    expect(resumo.pior?.horas).toBeCloseTo(2000)
  })

  it('lista vazia não quebra a mediana nem o pior caso', () => {
    const resumo = resumirOffline([], AGORA)

    expect(resumo.medianaHoras).toBeNull()
    expect(resumo.pior).toBeNull()
    expect(resumo.total).toBe(0)
  })
})

describe('filtrarPorFaixa', () => {
  it('devolve só os eventos da faixa pedida', () => {
    const eventos = [
      evento({ mlSn: 'A', throubleSince: desdeHa(2) }),
      evento({ mlSn: 'B', throubleSince: desdeHa(100) }),
      evento({ mlSn: 'C', throubleSince: '' }),
    ]

    expect(filtrarPorFaixa(eventos, 'de3a7d', AGORA).map((e) => e.mlSn)).toEqual(
      ['B'],
    )
    expect(filtrarPorFaixa(eventos, 'mais30d', AGORA)).toEqual([])
  })
})

describe('rankingCondominios', () => {
  it('agrupa por condomínio e ignora quem tem um só equipamento fora', () => {
    const eventos = [
      evento({ condo: 'Vila Nova', throubleSince: desdeHa(10) }),
      evento({ condo: 'Vila Nova', throubleSince: desdeHa(200) }),
      evento({ condo: 'vila nova ', throubleSince: desdeHa(5) }),
      evento({ condo: 'Solar', throubleSince: desdeHa(10) }),
    ]

    const ranking = rankingCondominios(eventos, AGORA)

    // 'vila nova ' com espaço e caixa diferente é outro condomínio para o
    // backend — aqui só o espaço é normalizado.
    expect(ranking).toHaveLength(1)
    expect(ranking[0].condo).toBe('Vila Nova')
    expect(ranking[0].total).toBe(2)
    expect(ranking[0].maiorHoras).toBeCloseTo(200)
  })

  it('respeita o limite, do maior para o menor', () => {
    const eventos = [
      evento({ condo: 'A', throubleSince: desdeHa(1) }),
      evento({ condo: 'A', throubleSince: desdeHa(1) }),
      evento({ condo: 'B', throubleSince: desdeHa(1) }),
      evento({ condo: 'B', throubleSince: desdeHa(1) }),
      evento({ condo: 'B', throubleSince: desdeHa(1) }),
    ]

    expect(rankingCondominios(eventos, AGORA, 1).map((r) => r.condo)).toEqual([
      'B',
    ])
  })
})

describe('rankingRecorrentes', () => {
  it('ordena por eventsCount e descarta quem caiu uma vez só', () => {
    const eventos = [
      evento({ mlSn: 'A', eventsCount: 1 }),
      evento({ mlSn: 'B', eventsCount: 12 }),
      evento({ mlSn: 'C', eventsCount: 4 }),
    ]

    expect(rankingRecorrentes(eventos).map((e) => e.mlSn)).toEqual(['B', 'C'])
  })
})
