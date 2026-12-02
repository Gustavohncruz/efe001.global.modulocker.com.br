import { ArtifactKind, type IArtifact } from '@/pages/manufacturing/types'
import {
  buildCreatePayload,
  devicesMissingTarget,
  EVO_ARTIFACT_DEVICE_TYPE,
  filterArtifactsByDeviceType,
  missingRequirements,
  normalizeDevices,
  sortArtifactsByVersionDesc,
  type IPlatformMigrationFormValues
} from '../helpers'
import { PlatformMigrationMode } from '../../types'

// Atalho: o formulário guarda pares, mas a maioria dos casos só se importa com
// a origem.
const origins = (...serialNumbers: string[]) =>
  serialNumbers.map((serialNumber) => ({
    serialNumber,
    targetSerialNumber: ''
  }))

const artifact = (partial: Partial<IArtifact>): IArtifact =>
  ({
    id: 'id',
    createdAt: '2026-07-29T12:00:00.000Z',
    kind: ArtifactKind.APK,
    deviceType: EVO_ARTIFACT_DEVICE_TYPE,
    version: '1.0.0',
    file: 'app.apk',
    hash: 'abc',
    description: null,
    bucketId: 'bucket',
    securityVersion: 1,
    signed: true,
    ...partial
  }) as IArtifact

const values = (
  partial: Partial<IPlatformMigrationFormValues> = {}
): IPlatformMigrationFormValues => ({
  description: 'Migração do piloto',
  scheduleMode: 'immediate',
  migrationMode: PlatformMigrationMode.sameSerial,
  initAt: '',
  evoArtifactId: 'artifact-uuid',
  devices: origins('0A1B2C3D4E5F60'),
  ...partial
})

describe('filterArtifactsByDeviceType', () => {
  it('descarta artefato de outro tipo de device', () => {
    // O mesmo endpoint serve firmware de controladora e APK do EVO: o seletor
    // da migração não pode oferecer o que não instala.
    const list = [
      artifact({ id: 'evo', deviceType: EVO_ARTIFACT_DEVICE_TYPE }),
      artifact({
        id: 'ctrl',
        deviceType: 'CONTROLLER',
        kind: ArtifactKind.FIRMWARE
      }),
      artifact({ id: 'legacy', deviceType: 'mlCondoLegacy' }),
      artifact({ id: 'sem-tipo', deviceType: null })
    ]

    expect(
      filterArtifactsByDeviceType(list, EVO_ARTIFACT_DEVICE_TYPE).map(
        (item) => item.id
      )
    ).toEqual(['evo'])
  })

  it('tolera lista ausente (primeiro render, antes do SWR responder)', () => {
    expect(
      filterArtifactsByDeviceType(undefined, EVO_ARTIFACT_DEVICE_TYPE)
    ).toEqual([])
  })
})

describe('sortArtifactsByVersionDesc', () => {
  it('ordena numericamente, não lexicograficamente', () => {
    // O erro clássico: '1.9' > '1.10' em ordenação de string.
    const list = [
      artifact({ id: 'a', version: '1.9.0' }),
      artifact({ id: 'b', version: '1.10.0' }),
      artifact({ id: 'c', version: '1.4.12' })
    ]

    expect(sortArtifactsByVersionDesc(list).map((item) => item.id)).toEqual([
      'b',
      'a',
      'c'
    ])
  })

  it('não muta a lista recebida do SWR', () => {
    const list = [
      artifact({ id: 'a', version: '1.0.0' }),
      artifact({ id: 'b', version: '2.0.0' })
    ]
    sortArtifactsByVersionDesc(list)

    expect(list.map((item) => item.id)).toEqual(['a', 'b'])
  })
})

describe('normalizeDevices', () => {
  it('apara espaços, descarta vazios e remove origens repetidas', () => {
    // A validação de unicidade do use-case devolve 400 se houver repetição.
    expect(
      normalizeDevices(origins(' 0A1B ', '0A1B', '', '   ', '0C2D'))
    ).toEqual([
      { serialNumber: '0A1B', targetSerialNumber: '' },
      { serialNumber: '0C2D', targetSerialNumber: '' }
    ])
  })

  it('apara também o destino', () => {
    expect(
      normalizeDevices([
        { serialNumber: ' 0A1B ', targetSerialNumber: ' 0NEW ' }
      ])
    ).toEqual([{ serialNumber: '0A1B', targetSerialNumber: '0NEW' }])
  })

  it('preserva a ordem de seleção', () => {
    expect(
      normalizeDevices(origins('c', 'a', 'b')).map((d) => d.serialNumber)
    ).toEqual(['c', 'a', 'b'])
  })

  it('tolera lista vazia', () => {
    expect(normalizeDevices([])).toEqual([])
  })
})

describe('devicesMissingTarget', () => {
  it('lista só as origens sem destino escolhido', () => {
    expect(
      devicesMissingTarget([
        { serialNumber: '0A1B', targetSerialNumber: '0NEW' },
        { serialNumber: '0C2D', targetSerialNumber: '' },
        { serialNumber: '0E3F', targetSerialNumber: '   ' }
      ]).map((d) => d.serialNumber)
    ).toEqual(['0C2D', '0E3F'])
  })
})

describe('missingRequirements', () => {
  it('não aponta pendência com o formulário completo', () => {
    expect(missingRequirements(values())).toEqual([])
  })

  it('considera descrição só de espaços como ausente', () => {
    expect(missingRequirements(values({ description: '   ' }))).toEqual([
      'Descrição'
    ])
  })

  it('cobra o APK do EVO', () => {
    expect(missingRequirements(values({ evoArtifactId: '' }))).toEqual([
      'APK do EVO'
    ])
  })

  it('cobra dispositivo quando a seleção só tem serial vazio', () => {
    expect(missingRequirements(values({ devices: origins('  ') }))).toEqual([
      'Dispositivos'
    ])
  })

  it('cobra o destino só no modo de novo serial', () => {
    const devices = origins('0A1B')

    expect(
      missingRequirements(
        values({ migrationMode: PlatformMigrationMode.newSerial, devices })
      )
    ).toEqual(['Destino dos dispositivos'])
    expect(
      missingRequirements(
        values({ migrationMode: PlatformMigrationMode.sameSerial, devices })
      )
    ).toEqual([])
  })

  it('cobra a data só no modo agendado', () => {
    expect(
      missingRequirements(values({ scheduleMode: 'scheduled', initAt: '' }))
    ).toEqual(['Data de início'])
    expect(
      missingRequirements(values({ scheduleMode: 'immediate', initAt: '' }))
    ).toEqual([])
  })

  it('lista todas as pendências na ordem da tela', () => {
    expect(
      missingRequirements(
        values({
          description: '',
          evoArtifactId: '',
          devices: [],
          scheduleMode: 'scheduled',
          initAt: ''
        })
      )
    ).toEqual(['Descrição', 'APK do EVO', 'Dispositivos', 'Data de início'])
  })
})

describe('buildCreatePayload', () => {
  it('omite initAt no modo imediato (o backend agenda para agora + folga)', () => {
    const payload = buildCreatePayload(values())

    expect(payload).toEqual({
      description: 'Migração do piloto',
      evoArtifactId: 'artifact-uuid',
      migrationMode: PlatformMigrationMode.sameSerial,
      devices: [{ serialNumber: '0A1B2C3D4E5F60' }]
    })
    expect('initAt' in payload).toBe(false)
  })

  it('envia initAt em ISO 8601 no modo agendado', () => {
    const payload = buildCreatePayload(
      values({ scheduleMode: 'scheduled', initAt: '2026-08-01T03:30' })
    )

    expect(payload.initAt).toBe(new Date('2026-08-01T03:30').toISOString())
  })

  it('descarta a data quando o operador volta para imediato', () => {
    // O campo guarda o valor escolhido; o modo é quem manda.
    const payload = buildCreatePayload(
      values({ scheduleMode: 'immediate', initAt: '2026-08-01T03:30' })
    )

    expect(payload.initAt).toBeUndefined()
  })

  it('apara a descrição e normaliza os dispositivos', () => {
    const payload = buildCreatePayload(
      values({
        description: '  Piloto  ',
        devices: origins(' 0A1B ', '0A1B', '0C2D')
      })
    )

    expect(payload.description).toBe('Piloto')
    expect(payload.devices).toEqual([
      { serialNumber: '0A1B' },
      { serialNumber: '0C2D' }
    ])
  })

  it('modo de mesmo serial: não manda destino nenhum', () => {
    // Mandar o destino no modo errado faz o backend recusar a criação inteira.
    const payload = buildCreatePayload(
      values({
        devices: [{ serialNumber: '0A1B', targetSerialNumber: '0NEW' }]
      })
    )

    expect(payload.devices).toEqual([{ serialNumber: '0A1B' }])
  })

  it('modo de novo serial: manda o par origem/destino', () => {
    const payload = buildCreatePayload(
      values({
        migrationMode: PlatformMigrationMode.newSerial,
        devices: [
          { serialNumber: '0A1B', targetSerialNumber: '0NEW1' },
          { serialNumber: '0C2D', targetSerialNumber: '0NEW2' }
        ]
      })
    )

    expect(payload.migrationMode).toBe(PlatformMigrationMode.newSerial)
    expect(payload.devices).toEqual([
      { serialNumber: '0A1B', targetSerialNumber: '0NEW1' },
      { serialNumber: '0C2D', targetSerialNumber: '0NEW2' }
    ])
  })
})
