import { ADMIN_NOTIFICATIONS_STATUS_KEY } from '@/helpers/platform-notifications'
import {
  sendNotificationProblems,
  toAdminNotificationsParams
} from './notifications'

describe('toAdminNotificationsParams', () => {
  it('sem situação, lista as pendentes', () => {
    expect(toAdminNotificationsParams({ offset: 0, limit: 20 })).toEqual({
      offset: 0,
      limit: 20,
      'status[eq]': 'pending'
    })
  })

  it('a situação escolhida vai para o request', () => {
    expect(
      toAdminNotificationsParams({
        [ADMIN_NOTIFICATIONS_STATUS_KEY]: 'accepted',
        'severity[eq]': 'error'
      })
    ).toEqual({ 'severity[eq]': 'error', 'status[eq]': 'accepted' })
  })

  it('todos vai sem situação, para incluir as excluídas', () => {
    expect(
      toAdminNotificationsParams({
        [ADMIN_NOTIFICATIONS_STATUS_KEY]: 'all',
        'userId[eq]': 'u1'
      })
    ).toEqual({ 'userId[eq]': 'u1' })
  })
})

describe('sendNotificationProblems', () => {
  it('devolve os problemas do 400', () => {
    const error = {
      response: { status: 400, data: { message: 'x', problems: ['a', 'b'] } }
    }
    expect(sendNotificationProblems(error)).toEqual(['a', 'b'])
  })

  it('ignora outros erros', () => {
    expect(sendNotificationProblems({ response: { status: 500 } })).toEqual([])
    expect(sendNotificationProblems(new Error('rede'))).toEqual([])
  })
})
