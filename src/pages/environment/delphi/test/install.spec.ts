import {
  installBlocker,
  installRequest,
  isInstallOpen,
  isSnapshot
} from '../helpers'

const ctx = { allowed: true, installed: '1.0.14337', busy: false }

describe('installRequest', () => {
  it('versão do ews023 leva artefato e sha256', () => {
    expect(
      installRequest(
        { version: '1.0.14400', artifactId: 'a-1', sha256: 'ff' },
        'rollout',
        '  versão nova '
      )
    ).toEqual({
      version: '1.0.14400',
      artifactId: 'a-1',
      sha256: 'ff',
      strategy: 'rollout',
      reason: 'versão nova'
    })
  })

  it('snapshot vai sem artefato', () => {
    expect(
      installRequest({ version: 'antes-20261124-101500' }, 'deploy', 'volta')
    ).toEqual({
      version: 'antes-20261124-101500',
      strategy: 'deploy',
      reason: 'volta'
    })
  })
})

describe('installBlocker', () => {
  it('libera versão diferente da instalada, com hash', () => {
    expect(installBlocker({ version: '1.0.14400', hash: 'ff' }, ctx)).toBeNull()
  })

  it('bloqueia sem permissão, em andamento, a instalada e sem hash', () => {
    expect(
      installBlocker(
        { version: '1.0.14400', hash: 'ff' },
        { ...ctx, allowed: false }
      )
    ).toMatch('perfil')
    expect(
      installBlocker(
        { version: '1.0.14400', hash: 'ff' },
        { ...ctx, busy: true }
      )
    ).toMatch('andamento')
    expect(installBlocker({ version: '1.0.14337', hash: 'ff' }, ctx)).toMatch(
      'instalada'
    )
    expect(installBlocker({ version: '1.0.14400' }, ctx)).toMatch('sha256')
  })

  it('snapshot não precisa de hash', () => {
    expect(installBlocker({ version: 'antes-20261124-101500' }, ctx)).toBeNull()
  })
})

describe('estado', () => {
  it('em andamento x terminada', () => {
    expect(
      ['requested', 'staging', 'installing'].every((s) =>
        isInstallOpen(s as never)
      )
    ).toBe(true)
    expect(isInstallOpen('succeeded')).toBe(false)
    expect(isInstallOpen('failed')).toBe(false)
  })

  it('reconhece o snapshot pelo prefixo', () => {
    expect(isSnapshot('antes-20261124-101500')).toBe(true)
    expect(isSnapshot('0.0.0.0')).toBe(false)
  })
})
