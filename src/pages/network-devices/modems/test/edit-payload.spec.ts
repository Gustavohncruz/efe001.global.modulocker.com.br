import { toUpdatePayload } from '../edit/payload'

const values = {
  description: ' Portaria Torre A ',
  model: 'AQUARIO-2002',
  site_id: '',
  operator: 'Vivo',
  apn: 'smart.m2m.vivo.com.br',
  hasApnCredentials: true,
  apn_user: 'vivo',
  apn_password: '',
  line: '11 97412-3381'
}

const modem = { apn: 'smart.m2m.vivo.com.br', apnUser: 'vivo' }

describe('toUpdatePayload', () => {
  it('manda nulo no campo esvaziado, em vez de omiti-lo', () => {
    expect(
      toUpdatePayload({ ...values, operator: '', line: '  ' }, modem)
    ).toEqual({
      description: 'Portaria Torre A',
      model: 'AQUARIO-2002',
      site_id: null,
      operator: null,
      line: null
    })
  })

  it('não manda a APN nem a credencial quando nada mudou nelas', () => {
    const payload = toUpdatePayload(values, modem)

    expect(payload).not.toHaveProperty('apn')
    expect(payload).not.toHaveProperty('apn_user')
    expect(payload).not.toHaveProperty('apn_password')
  })

  it('tira a credencial ao desmarcar, e ao apagar a APN', () => {
    expect(
      toUpdatePayload({ ...values, hasApnCredentials: false }, modem)
    ).toMatchObject({ apn_user: null })

    expect(toUpdatePayload({ ...values, apn: '' }, modem)).toMatchObject({
      apn: null,
      apn_user: null
    })
  })

  it('manda a credencial nova e a senha digitada', () => {
    expect(
      toUpdatePayload(
        { ...values, apn: 'zap.vivo.com.br', apn_user: 'outro', apn_password: 'segredo' },
        modem
      )
    ).toMatchObject({ apn: 'zap.vivo.com.br', apn_user: 'outro', apn_password: 'segredo' })
  })
})
