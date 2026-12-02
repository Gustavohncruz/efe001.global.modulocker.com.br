import {
  boxStatus,
  brokerHistory,
  contarQuedas,
  formatDuration,
  numeroPorTag,
  parseReading,
  deviceAlerts,
  deviceVerdict,
  equipamentoDoStatus,
  resumoRede,
  ultimoTesteBateria,
  connectionLabel,
  filterDevices,
  formatAge,
  formatVolts,
  isParkEvoFilter,
  versionLabel
} from './helpers'
import type {
  BatteryTestPoint,
  ParkDeviceRow
} from '@/pages/dashboard/types'

const device = (patch: Partial<ParkDeviceRow>): ParkDeviceRow =>
  ({
    serialNumber: 'MDL-1',
    description: null,
    ownerDescription: null,
    observadoEm: '2026-09-11T14:00:00.000Z',
    ageSeconds: 30,
    respondeu: true,
    semObservacao: false,
    conectadoAoBroker: true,
    keepaliveEm: null,
    semRedeAc: false,
    semBateria: false,
    modulosOffline: 0,
    controladoraIndisponivel: false,
    boxesOffline: 0,
    boxesViolados: 0,
    boxesAbertos: 0,
    boxesComFalhaAbertura: 0,
    encomendasAtivas: 0,
    boxesTotal: 10,
    appVersion: '2.0.0.196',
    unitCount: 10,
    usersCount: 20,
    storageFreeBytes: 5 * 1024 ** 3,
    storageTotalBytes: 10 * 1024 ** 3,
    clockSkewSeconds: 2,
    autoTimeEnabled: true,
    moduleMaxRxTxRatio: 1.1,
    powerAlive: true,
    dbVersion: 202609081500,
    oldestDeliveryAt: null,
    appDesatualizado: false,
    online: true,
    semKeepalive: false,
    noCadastro: true,
    boxesDisponiveis: 5,
    reinicios: 0,
    reiniciosInesperados: 0,
    violacoesEventos: 0,
    updatesDestravados: 0,
    acessosTecnicos: 0,
    quedasConexao: 0,
    bateriaSemDesfecho: false,
    bateriaReprovada: false,
    relogioZerado: false,
    sensorTemperaturaComErro: false,
    firmwareVersion: null,
    connectionKind: null,
    carrier: null,
    iccid: null,
    ...patch
  }) as ParkDeviceRow

describe('filterDevices', () => {

  it('não inclui device sem leitura nos recortes de falha', () => {
    const semLeitura = device({
      semObservacao: true,
      respondeu: false,
      semRedeAc: null,
      semBateria: null,
      boxesViolados: null,
      boxesAbertos: null,
      modulosOffline: null,
      controladoraIndisponivel: null
    })

    expect(filterDevices([semLeitura], 'sem-rede-ac')).toHaveLength(0)
    expect(filterDevices([semLeitura], 'sem-bateria')).toHaveLength(0)
    expect(filterDevices([semLeitura], 'box-violado')).toHaveLength(0)
    expect(filterDevices([semLeitura], 'bridge-offline')).toHaveLength(0)
    expect(filterDevices([semLeitura], 'controladora-indisponivel')).toHaveLength(0)
  })

  it('inclui device sem leitura apenas no recorte de sem observação', () => {
    const semLeitura = device({ semObservacao: true, respondeu: false })

    expect(filterDevices([semLeitura], 'sem-observacao')).toHaveLength(1)
  })

  it('separa quem falhou na leitura de quem está sem observação', () => {
    const falhou = device({ respondeu: false, semObservacao: false })
    const semObservacao = device({ respondeu: false, semObservacao: true })

    expect(filterDevices([falhou, semObservacao], 'nao-responderam')).toEqual([falhou])
  })

  it('recorta por falha de energia', () => {
    const semAc = device({ semRedeAc: true })
    expect(filterDevices([semAc, device({})], 'sem-rede-ac')).toEqual([semAc])
  })

  it('recorta por contadores de box maiores que zero', () => {
    const violado = device({ boxesViolados: 2 })
    const aberto = device({ boxesAbertos: 1 })

    expect(filterDevices([violado, aberto], 'box-violado')).toEqual([violado])
    expect(filterDevices([violado, aberto], 'box-aberto')).toEqual([aberto])
  })

  it('não conta como fora do broker quem está com conectividade indisponível', () => {
    const indisponivel = device({ conectadoAoBroker: null })
    const foraDoBroker = device({ conectadoAoBroker: false })

    expect(filterDevices([indisponivel, foraDoBroker], 'sem-broker')).toEqual([foraDoBroker])
  })

  it('recorta devices com encomenda ativa', () => {
    const comEncomenda = device({ encomendasAtivas: 3 })
    expect(filterDevices([comEncomenda, device({})], 'com-encomenda')).toEqual([comEncomenda])
  })
})

describe('recortes de saúde e conformidade', () => {

  it('recorta device instalado sem cadastro', () => {
    const semCadastro = device({ unitCount: 0, usersCount: 0 })
    expect(filterDevices([semCadastro, device({})], 'sem-cadastro')).toEqual([semCadastro])
  })

  it('recorta disco abaixo do limite', () => {
    const cheio = device({
      storageFreeBytes: 0.5 * 1024 ** 3,
      storageTotalBytes: 10 * 1024 ** 3
    })
    expect(filterDevices([cheio, device({})], 'disco-baixo')).toEqual([cheio])
  })

  it('não recorta disco quando o device não reportou', () => {
    const semLeitura = device({ storageFreeBytes: null, storageTotalBytes: null })
    expect(filterDevices([semLeitura], 'disco-baixo')).toHaveLength(0)
  })

  it('recorta relógio desviado pelos dois lados', () => {
    const adiantado = device({ clockSkewSeconds: -600 })
    const atrasado = device({ clockSkewSeconds: 600 })
    expect(filterDevices([adiantado, atrasado, device({})], 'relogio-desviado')).toHaveLength(2)
  })

  it('recorta app fora da versão publicada', () => {
    const velho = device({ appDesatualizado: true })
    const semAlvo = device({ appDesatualizado: null })
    expect(filterDevices([velho, semAlvo, device({})], 'app-desatualizado')).toEqual([velho])
  })

  it('recorta fonte muda sem pegar quem não reportou', () => {
    const muda = device({ powerAlive: false })
    const semLeitura = device({ powerAlive: null })
    expect(filterDevices([muda, semLeitura], 'fonte-muda')).toEqual([muda])
  })
})

describe('recortes positivos', () => {

  it('todos devolve o parque inteiro', () => {
    const lista = [device({}), device({ serialNumber: 'MDL-2' })]
    expect(filterDevices(lista, 'todos')).toHaveLength(2)
  })

  it('no-broker recorta quem está conectado', () => {
    const conectado = device({ conectadoAoBroker: true })
    const fora = device({ conectadoAoBroker: false })
    const indisponivel = device({ conectadoAoBroker: null })

    expect(filterDevices([conectado, fora, indisponivel], 'no-broker')).toEqual([conectado])
  })

  it('respondendo exclui quem está sem observação', () => {
    const ok = device({ respondeu: true, semObservacao: false })
    const mudo = device({ respondeu: true, semObservacao: true })

    expect(filterDevices([ok, mudo], 'respondendo')).toEqual([ok])
  })
})

describe('recortes dos cards positivos e de evento', () => {

  it('online exige broker e keepalive juntos', () => {
    const online = device({ online: true })
    const parcial = device({ online: false })
    const indisponivel = device({ online: null })

    expect(filterDevices([online, parcial, indisponivel], 'online')).toEqual([online])
  })

  it('recorta quem está na versão publicada', () => {
    const atual = device({ appDesatualizado: false })
    const velho = device({ appDesatualizado: true })
    const semAlvo = device({ appDesatualizado: null })

    expect(filterDevices([atual, velho, semAlvo], 'app-atualizado')).toEqual([atual])
  })

  it('recorta instalados no cadastro sem pegar indisponível', () => {
    const dentro = device({ noCadastro: true })
    const fora = device({ noCadastro: false })
    const indisponivel = device({ noCadastro: null })

    expect(filterDevices([dentro, fora, indisponivel], 'no-cadastro')).toEqual([dentro])
  })

  it('recorta device com box livre', () => {
    const livre = device({ boxesDisponiveis: 3 })
    const cheio = device({ boxesDisponiveis: 0 })

    expect(filterDevices([livre, cheio], 'com-box-livre')).toEqual([livre])
  })

  it('recorta reinício inesperado e instabilidade', () => {
    const inesperado = device({ reinicios: 2, reiniciosInesperados: 2 })
    const instavel = device({ reinicios: 12, reiniciosInesperados: 0 })

    expect(filterDevices([inesperado, instavel], 'com-reinicio-inesperado')).toEqual([inesperado])
    expect(filterDevices([inesperado, instavel], 'reinicio-instavel')).toEqual([instavel])
  })

  it('recorta os problemas de bateria', () => {
    const semDesfecho = device({ bateriaSemDesfecho: true })
    const reprovada = device({ bateriaReprovada: true })

    expect(filterDevices([semDesfecho, reprovada], 'bateria-sem-desfecho')).toEqual([semDesfecho])
    expect(filterDevices([semDesfecho, reprovada], 'bateria-reprovada')).toEqual([reprovada])
  })

  it('recorta quedas de conexão e acesso técnico', () => {
    const caiu = device({ quedasConexao: 4 })
    const acessado = device({ acessosTecnicos: 1 })

    expect(filterDevices([caiu, acessado], 'com-queda')).toEqual([caiu])
    expect(filterDevices([caiu, acessado], 'acesso-tecnico')).toEqual([acessado])
  })

  it('recorta sem keepalive sem pegar quem não foi consultado', () => {
    const sem = device({ semKeepalive: true })
    const indisponivel = device({ semKeepalive: null })

    expect(filterDevices([sem, indisponivel], 'sem-keepalive')).toEqual([sem])
  })
})

describe('isParkEvoFilter', () => {

  it('aceita os recortes conhecidos', () => {
    expect(isParkEvoFilter('sem-rede-ac')).toBe(true)
  })

  it('rejeita valor fora da lista', () => {
    expect(isParkEvoFilter('qualquer-coisa')).toBe(false)
    expect(isParkEvoFilter(undefined)).toBe(false)
  })
})

describe('rótulos', () => {

  it('traduz o tipo de conexão', () => {
    expect(connectionLabel('mobile')).toBe('Chip')
    expect(connectionLabel('ethernet')).toBe('Ethernet')
  })

  it('marca ausência de rede como sem informação', () => {
    expect(connectionLabel(null)).toBe('Sem informação')
  })

  it('marca versão ausente como sem informação', () => {
    expect(versionLabel(null)).toBe('Sem informação')
    expect(versionLabel('2.0.0.196')).toBe('2.0.0.196')
  })
})

describe('formatação', () => {

  it('resume a idade da leitura', () => {
    expect(formatAge(30)).toBe('agora')
    expect(formatAge(180)).toBe('há 3 min')
    expect(formatAge(7200)).toBe('há 2 h')
    expect(formatAge(172800)).toBe('há 2 d')
  })

  it('mostra travessão quando não houve leitura', () => {
    expect(formatAge(null)).toBe('-')
    expect(formatVolts(null)).toBe('-')
  })

  it('formata a tensão no padrão pt-BR', () => {
    expect(formatVolts(12.4)).toBe('12,40 V')
  })
})

describe('recortes de sinal de vida', () => {
  /** Instante N horas antes de agora, para não depender de data fixa. */
  const horasAtras = (horas: number) =>
    new Date(Date.now() - horas * 3_600_000).toISOString()

  it('considera calado quem passou de 24h sem keepalive', () => {
    const recente = device({ keepaliveEm: horasAtras(2) })
    const antigo = device({ keepaliveEm: horasAtras(48) })

    expect(filterDevices([recente, antigo], 'calado-24h')).toEqual([antigo])
  })

  it('quem nunca deu keepalive entra em calado, não fica de fora', () => {
    const nunca = device({ keepaliveEm: null })

    expect(filterDevices([nunca], 'calado-24h')).toHaveLength(1)
  })

  it('data ilegível conta como calado, e não como sinal recente', () => {
    const quebrado = device({ keepaliveEm: 'nao-e-data' })

    expect(filterDevices([quebrado], 'calado-24h')).toHaveLength(1)
  })

  it('a divergência é o calado que segue com sessão no broker', () => {
    const divergente = device({
      conectadoAoBroker: true,
      keepaliveEm: horasAtras(200)
    })
    const coerente = device({
      conectadoAoBroker: false,
      keepaliveEm: horasAtras(200)
    })
    const saudavel = device({
      conectadoAoBroker: true,
      keepaliveEm: horasAtras(1)
    })

    expect(
      filterDevices([divergente, coerente, saudavel], 'mudo-com-broker')
    ).toEqual([divergente])
  })

  it('conectividade desconhecida não vira divergência', () => {
    const semInfo = device({
      conectadoAoBroker: null,
      keepaliveEm: horasAtras(200)
    })

    expect(filterDevices([semInfo], 'mudo-com-broker')).toHaveLength(0)
  })
})

const teste = (patch: Partial<BatteryTestPoint>): BatteryTestPoint => ({
  at: '2026-10-01T10:00:00.000Z',
  passed: true,
  minBatteryMv: 12400,
  endBatteryMv: 12600,
  peakDischargeMa: 900,
  minPassMv: 11500,
  ...patch
})

describe('deviceVerdict', () => {

  it('afirma operação normal sem alerta', () => {
    expect(deviceVerdict(device({}), []).tone).toBe('ok')
  })

  it('prioriza a falta de leitura sobre o resto', () => {
    const calado = device({ semObservacao: true, conectadoAoBroker: false })
    expect(deviceVerdict(calado, []).tone).toBe('critico')
    expect(deviceVerdict(calado, []).titulo).toMatch(/^Sem leitura/)
  })

  it('diz que nunca respondeu quando não há idade de leitura', () => {
    const novo = device({ semObservacao: true, ageSeconds: null })
    expect(deviceVerdict(novo, []).titulo).toBe('Nunca respondeu')
  })

  it('separa fora do broker de keepalive atrasado', () => {
    expect(deviceVerdict(device({ conectadoAoBroker: false }), []).titulo).toBe('Fora do broker')
    expect(deviceVerdict(device({ online: false }), []).tone).toBe('atencao')
  })

  it('não trata conectividade indisponível como fora do broker', () => {
    const semFonte = device({ conectadoAoBroker: null, online: null })
    expect(deviceVerdict(semFonte, []).tone).toBe('ok')
  })

  it('herda o pior tom dos alertas', () => {
    const alertas = deviceAlerts(device({ semRedeAc: true, boxesAbertos: 1 }))
    expect(deviceVerdict(device({}), alertas).tone).toBe('critico')
  })
})

describe('deviceAlerts', () => {

  it('não alerta device saudável', () => {
    expect(deviceAlerts(device({}))).toHaveLength(0)
  })

  it('não alerta campo que o device não reportou', () => {
    const semLeitura = device({
      semRedeAc: null,
      semBateria: null,
      boxesViolados: null,
      powerAlive: null,
      storageFreeBytes: null
    })
    expect(deviceAlerts(semLeitura)).toHaveLength(0)
  })

  it('ordena críticos antes dos de atenção', () => {
    const alertas = deviceAlerts(device({ boxesAbertos: 2, boxesViolados: 1 }))
    expect(alertas.map((a) => a.chave)).toEqual(['box-violado', 'box-aberto'])
    expect(alertas[0].titulo).toBe('1 box violado')
    expect(alertas[1].titulo).toBe('2 portas abertas')
  })

  it('alerta o último teste de bateria reprovado', () => {
    const reprovado = teste({ passed: false, minBatteryMv: 11200 })
    expect(deviceAlerts(device({}), reprovado)[0].chave).toBe('bateria-reprovada')
    expect(deviceAlerts(device({}), teste({}))).toHaveLength(0)
  })
})

describe('ultimoTesteBateria e contarQuedas', () => {

  it('escolhe o teste mais recente fora de ordem', () => {
    const antigo = teste({ at: '2026-10-01T10:00:00.000Z' })
    const recente = teste({ at: '2026-10-05T10:00:00.000Z', passed: false })
    expect(ultimoTesteBateria([recente, antigo])).toBe(recente)
    expect(ultimoTesteBateria([])).toBeNull()
  })

  it('conta só a saída do broker, não a volta', () => {
    const mudanca = (connected: boolean, previous: boolean | null) => ({
      occurredAt: '2026-10-01T10:00:00.000Z',
      connected,
      previous,
      sinceAt: null,
      durationSeconds: null
    })
    expect(
      contarQuedas([mudanca(false, true), mudanca(true, false), mudanca(false, null)])
    ).toBe(2)
  })
})

describe('formatDuration', () => {

  it('escolhe a unidade pela grandeza', () => {
    expect(formatDuration(null)).toBe('-')
    expect(formatDuration(42)).toBe('42 s')
    expect(formatDuration(42 * 60)).toBe('42 min')
    expect(formatDuration(3 * 3600 + 5 * 60)).toBe('3 h 5 min')
    expect(formatDuration(2 * 86400 + 4 * 3600)).toBe('2 d 4 h')
  })
})

describe('brokerHistory', () => {

  const mudanca = (
    occurredAt: string,
    connected: boolean,
    durationSeconds: number | null
  ) => ({
    occurredAt,
    connected,
    previous: !connected,
    sinceAt: null,
    durationSeconds
  })

  it('dá a cada estado a duração até a mudança seguinte, mais recente primeiro', () => {
    const agora = new Date('2026-10-13T12:00:00.000Z').getTime()
    const linhas = brokerHistory(
      [
        mudanca('2026-10-13T10:00:00.000Z', false, 3600),
        mudanca('2026-10-13T10:42:00.000Z', true, 42 * 60)
      ],
      agora
    )

    expect(linhas.map((linha) => linha.connected)).toEqual([true, false])
    expect(linhas[0]).toMatchObject({ atual: true, durationSeconds: 78 * 60 })
    expect(linhas[1]).toMatchObject({ atual: false, durationSeconds: 42 * 60 })
  })
})

describe('boxStatus', () => {

  const box = (patch: Partial<Parameters<typeof boxStatus>[0]>) => ({
    tag: 1,
    size: 'M',
    alive: true,
    enrolled: true,
    blocked: false,
    tampered: false,
    doorClosed: true,
    businessState: 'AVAILABLE_TO_DELIVERY',
    ...patch
  })

  it('prioriza violação, depois fechadura muda e porta aberta', () => {
    expect(boxStatus(box({ tampered: true, doorClosed: false }))).toBe('violado')
    expect(boxStatus(box({ alive: false, doorClosed: false }))).toBe('offline')
    expect(boxStatus(box({ doorClosed: false }))).toBe('aberto')
  })

  it('separa ocupado, livre e indisponível pelo estado de negócio', () => {
    expect(boxStatus(box({ businessState: 'IN_USE' }))).toBe('ocupado')
    expect(boxStatus(box({}))).toBe('livre')
    expect(boxStatus(box({ blocked: true }))).toBe('indisponivel')
    expect(boxStatus(box({ businessState: 'NOT_ENROLLED' }))).toBe('indisponivel')
  })
})

describe('parseReading', () => {

  it('lê o número das leituras textuais do equipamento', () => {
    expect(parseReading('13,91V')).toBe(13.91)
    expect(parseReading('52mA')).toBe(52)
    expect(parseReading('UNKNOWN')).toBeNull()
    expect(parseReading(undefined)).toBeNull()
  })
})

describe('numeroPorTag', () => {

  it('numera os boxes na ordem do desenho, pulando o controle', () => {
    const numeros = numeroPorTag([
      {
        slot: 2,
        boxes: [
          { tag: 30, slot: 1, size: 'P' },
          { tag: 65535, slot: 2, size: 'C' }
        ]
      },
      {
        slot: 1,
        boxes: [
          { tag: 11, slot: 2, size: 'M' },
          { tag: 10, slot: 1, size: 'G' }
        ]
      }
    ])

    expect([...numeros]).toEqual([
      [10, 1],
      [11, 2],
      [30, 3]
    ])
  })
})

describe('equipamentoDoStatus', () => {
  const payload = {
    info: { version: '2.0.0.276', dbVersion: 202610061200 },
    android: {
      androidVersion: '7.1.2',
      sdkVersion: 25,
      buildDate: '07/01/2022 05:58:02',
      deviceManufacturer: 'rockchip',
      deviceModel: 'rk312x',
      board: '',
      processorArchitecture: 'armeabi-v7a'
    },
    controller: { present: false, version: '', build: 0 },
    power: { firmware: { present: false, version: '' } },
    camera: { isRockchip: true, isActive: false, cameraCount: 1 }
  }

  it('lê versões, hardware e câmera do status e deixa a rede nula sem a seção', () => {
    const equipamento = equipamentoDoStatus(payload)

    expect(equipamento.apk).toBe('2.0.0.276')
    expect(equipamento.banco).toBe(202610061200)
    expect(equipamento.android).toEqual({
      versao: '7.1.2',
      sdk: 25,
      build: '07/01/2022 05:58:02'
    })
    expect(equipamento.hardware).toMatchObject({
      fabricante: 'rockchip',
      modelo: 'rk312x',
      placa: null,
      arquitetura: 'armeabi-v7a'
    })
    expect(equipamento.controladora).toEqual({
      presente: false,
      versao: null,
      placa: null,
      build: null
    })
    expect(equipamento.camera).toMatchObject({ rockchip: true, ativa: false })
    expect(equipamento.rede).toBeNull()
  })

  it('lê a seção de rede quando o APK publica', () => {
    const { rede } = equipamentoDoStatus({
      ...payload,
      network: {
        kind: 'mobile',
        networkType: '4G',
        carrier: 'VIVO',
        iccid: '8955',
        ipAddress: '10.1.2.3',
        dns: ['8.8.8.8', '']
      }
    })

    expect(rede).toMatchObject({ kind: 'mobile', carrier: 'VIVO', dns: ['8.8.8.8'] })
    expect(resumoRede(rede!)).toBe('VIVO · 4G · SIM 8955')
  })

  it('resume Wi-Fi pela rede e IP, e tipo desconhecido vira nulo', () => {
    const { rede } = equipamentoDoStatus({
      network: { kind: 'satelite', ssid: 'Portaria', ipAddress: '192.168.0.9' }
    })

    expect(rede?.kind).toBeNull()
    expect(resumoRede({ ...rede!, kind: 'wifi' })).toBe('Portaria · 192.168.0.9')
  })
})
