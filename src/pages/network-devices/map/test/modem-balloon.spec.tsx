/* eslint-disable @typescript-eslint/no-explicit-any */

import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { ModemBalloon } from '../modem-balloon'

const recent = new Date(Date.now() - 40 * 1000).toISOString()
const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString()

const modem: any = {
  id: 'm1',
  serialNumber: '0D954C81D40000',
  description: 'AQUARIO#1',
  presence: {
    online: true,
    connected: true,
    keepaliveFresh: true,
    lastKeepaliveAt: recent
  },
  mobile: { operator: 'Claro', technology: 'LTE', csq: '77' },
  usage: { totalBytesWan: 482 * 1024 * 1024 }
}

const show = (props: any) =>
  render(
    appThemeWrapper(
      <ModemBalloon color="#27CE88" onOpen={jest.fn()} {...props} />
    )
  )

describe('ModemBalloon', () => {
  it('mostra o status rapido do modem online', () => {
    show({ modem, site: { name: 'Galeria 90' } })

    expect(screen.getByText('Galeria 90')).toBeInTheDocument()
    expect(screen.getByText('● online')).toBeInTheDocument()
    expect(
      screen.getByText('Claro · LTE · 77% · keepalive agora')
    ).toBeInTheDocument()
    expect(screen.getByText('482 MB')).toBeInTheDocument()
  })

  it('diz ha quanto tempo o modem offline parou de falar', () => {
    show({
      modem: {
        ...modem,
        presence: {
          online: false,
          connected: false,
          keepaliveFresh: false,
          lastKeepaliveAt: twoHoursAgo
        },
        usage: null
      },
      site: { name: 'Easytech' }
    })

    expect(screen.getByText('● offline há 2h')).toBeInTheDocument()
    expect(screen.getByText('-')).toBeInTheDocument()
  })

  it('avisa a posicao aproximada quando nao ha local e abre o painel no numero de serie', () => {
    const onOpen = jest.fn()
    render(
      appThemeWrapper(
        <ModemBalloon
          modem={modem}
          accuracyM={1200}
          color="#27CE88"
          onOpen={onOpen}
        />
      )
    )

    expect(
      screen.getByText('Posição aproximada pela célula, raio de 1200 m')
    ).toBeInTheDocument()
    fireEvent.click(screen.getByText('0D954C81D40000'))
    expect(onOpen).toHaveBeenCalled()
  })
})
