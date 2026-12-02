import {
  EmulatorChannel,
  EmulatorRuntime,
  emulatorInstanceActions,
  emulatorRuntimeLabel
} from '../../types'
import {
  CAMERA_CHUNK_BYTES,
  CAMERA_HEADER_BYTES,
  cameraFrame,
  emulatorChannelUrl,
  frameChunks
} from '../screen/helpers'
import { STARTING_REFRESH_MS, startingRefreshInterval } from '../services'

jest.mock('@/services/emulators', () => ({}))

describe('emulatorChannelUrl', () => {
  it('usa wss no portal em HTTPS, no próprio host', () => {
    expect(
      emulatorChannelUrl('abc123', EmulatorChannel.screen, {
        protocol: 'https:',
        host: 'portal.example'
      })
    ).toBe('wss://portal.example/emuladores/stream/abc123/tela')
  })

  it('usa ws em HTTP e mantém a porta', () => {
    expect(
      emulatorChannelUrl('abc123', EmulatorChannel.camera, {
        protocol: 'http:',
        host: 'localhost:8080'
      })
    ).toBe('ws://localhost:8080/emuladores/stream/abc123/camera')
  })
})

describe('cameraFrame', () => {
  it('grava largura e altura em little-endian e um byte por pixel', () => {
    const rgba = [255, 255, 255, 255, 0, 0, 0, 255]
    const frame = cameraFrame(rgba, 2, 1)

    expect(Array.from(frame.subarray(0, CAMERA_HEADER_BYTES))).toEqual([
      2, 0, 1, 0
    ])
    expect(frame).toHaveLength(CAMERA_HEADER_BYTES + 2)
    expect(frame[CAMERA_HEADER_BYTES]).toBe(255)
    expect(frame[CAMERA_HEADER_BYTES + 1]).toBe(0)
  })

  it('pesa verde mais que vermelho, e vermelho mais que azul', () => {
    const frame = cameraFrame(
      [255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255],
      3,
      1
    )
    const [red, green, blue] = Array.from(frame.subarray(CAMERA_HEADER_BYTES))

    expect(green).toBeGreaterThan(red)
    expect(red).toBeGreaterThan(blue)
    expect([red, green, blue]).toEqual([76, 149, 28])
  })

  it('leva dimensões acima de 255 nos dois bytes', () => {
    const frame = cameraFrame(new Uint8Array(640 * 1 * 4), 640, 1)

    expect(new DataView(frame.buffer).getUint16(0, true)).toBe(640)
  })
})

describe('frameChunks', () => {
  it('divide sem perder nem repetir bytes', () => {
    const frame = Uint8Array.from({ length: 10 }, (_, index) => index)
    const chunks = frameChunks(frame, 4)

    expect(chunks.map((chunk) => chunk.length)).toEqual([4, 4, 2])
    expect(chunks.flatMap((chunk) => Array.from(chunk))).toEqual(
      Array.from(frame)
    )
  })

  it('devolve um pedaço só quando o quadro cabe', () => {
    expect(frameChunks(new Uint8Array(CAMERA_CHUNK_BYTES))).toHaveLength(1)
    expect(frameChunks(new Uint8Array(CAMERA_CHUNK_BYTES + 1))).toHaveLength(2)
  })
})

describe('estado da instância', () => {
  it('rotula os estados e devolve o desconhecido como veio', () => {
    expect(emulatorRuntimeLabel(EmulatorRuntime.starting)).toBe('Subindo')
    expect(emulatorRuntimeLabel(EmulatorRuntime.running)).toBe('No ar')
    expect(emulatorRuntimeLabel(EmulatorRuntime.stopped)).toBe('Parado')
    expect(emulatorRuntimeLabel(EmulatorRuntime.error)).toBe('Erro')
    expect(emulatorRuntimeLabel('novo')).toBe('novo')
    expect(emulatorRuntimeLabel(null)).toBe('—')
  })

  it.each([
    [EmulatorRuntime.running, { canOpen: true, canStart: false, canStop: true }],
    [EmulatorRuntime.starting, { canOpen: false, canStart: false, canStop: true }],
    [EmulatorRuntime.stopped, { canOpen: false, canStart: true, canStop: false }],
    [EmulatorRuntime.error, { canOpen: false, canStart: false, canStop: false }]
  ])('ações de %s', (runtime, expected) => {
    expect(emulatorInstanceActions(runtime)).toEqual(expected)
  })
})

describe('startingRefreshInterval', () => {
  const instance = (runtime: string) => ({ runtime }) as never

  it('só atualiza sozinho enquanto há instância subindo', () => {
    expect(
      startingRefreshInterval({ data: [instance('running'), instance('starting')] })
    ).toBe(STARTING_REFRESH_MS)
    expect(
      startingRefreshInterval({ data: [instance('running'), instance('stopped')] })
    ).toBe(0)
    expect(startingRefreshInterval({ data: [] })).toBe(0)
    expect(startingRefreshInterval(undefined)).toBe(0)
  })
})
