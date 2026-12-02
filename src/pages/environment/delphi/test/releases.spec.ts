import type { IArtifact } from '@/pages/manufacturing/types'
import { compareVersions, sortReleases } from '../helpers'

const artifact = (version: string, createdAt: string) =>
  ({ id: version, version, createdAt }) as IArtifact

const releases = [
  artifact('1.0.99', '2026-11-20T10:00:00Z'),
  artifact('1.0.101-dev.gabc1234', '2026-11-22T10:00:00Z'),
  artifact('1.0.100', '2026-11-21T10:00:00Z'),
  artifact('1.0.101', '2026-11-21T09:00:00Z')
]

const versions = (list: IArtifact[]) => list.map((r) => r.version)

describe('compareVersions', () => {
  it('compara por número, não como texto', () => {
    expect(compareVersions('1.0.100', '1.0.99')).toBeGreaterThan(0)
  })

  it('pré-release fica abaixo da versão de mesmo número', () => {
    expect(compareVersions('1.0.101-dev.gabc1234', '1.0.101')).toBeLessThan(0)
    expect(compareVersions('1.0.101-dev.gabc1234', '1.0.100')).toBeGreaterThan(
      0
    )
  })
})

describe('sortReleases', () => {
  it('ordena por data de publicação', () => {
    expect(versions(sortReleases(releases, 'data-desc'))).toEqual([
      '1.0.101-dev.gabc1234',
      '1.0.100',
      '1.0.101',
      '1.0.99'
    ])
    expect(versions(sortReleases(releases, 'data-asc'))[0]).toBe('1.0.99')
  })

  it('ordena por versão', () => {
    expect(versions(sortReleases(releases, 'versao-asc'))).toEqual([
      '1.0.99',
      '1.0.100',
      '1.0.101-dev.gabc1234',
      '1.0.101'
    ])
    expect(versions(sortReleases(releases, 'versao-desc'))[0]).toBe('1.0.101')
  })

  it('não altera a lista recebida', () => {
    const copy = [...releases]
    sortReleases(releases, 'versao-asc')
    expect(releases).toEqual(copy)
  })
})
