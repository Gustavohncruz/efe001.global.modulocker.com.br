import { act, fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type { IDeliveryPicture } from '@/pages/condominiums/types/transactions'
import { DeliveryPictures } from '../details/components/delivery-pictures'

const getPicture = jest.fn()

jest.mock('@/services/condominiums/transactions', () => ({
  useGetDeliveryPictureBlob: () => ({ mutate: getPicture })
}))

const picture = (id: string): IDeliveryPicture => ({
  id,
  captureId: `ocr-${id}`,
  capturedAt: '2026-10-06T10:00:00.000Z',
  fileSize: '150000'
})

const setup = (pictures: IDeliveryPicture[]) =>
  render(
    appThemeWrapper(<DeliveryPictures deliveryId="del-1" pictures={pictures} />)
  )

beforeAll(() => {
  global.URL.revokeObjectURL = jest.fn()
})

beforeEach(() => {
  getPicture.mockReset()
})

describe('Foto da etiqueta da encomenda', () => {
  it('busca a foto pelo cliente autenticado e mostra a miniatura', async () => {
    getPicture.mockResolvedValue('blob:foto-1')

    setup([picture('p1')])

    expect(getPicture).toHaveBeenCalledWith('del-1', 'p1')
    expect(await screen.findByAltText('Foto da etiqueta')).toHaveAttribute(
      'src',
      'blob:foto-1'
    )
  })

  it('abre a foto inteira ao clicar na miniatura', async () => {
    getPicture.mockResolvedValue('blob:foto-1')

    setup([picture('p1')])
    await screen.findByAltText('Foto da etiqueta')

    await act(async () => {
      fireEvent.click(screen.getByTitle(/Ver a foto da etiqueta/))
    })

    expect(screen.getAllByAltText('Foto da etiqueta')).toHaveLength(2)
  })

  it('sem foto não busca nada', () => {
    setup([])

    expect(getPicture).not.toHaveBeenCalled()
  })
})
