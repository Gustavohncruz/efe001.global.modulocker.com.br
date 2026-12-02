import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import type { IndicatorAction, IndicatorItem } from '@/pages/dashboard/types'
import { ActionConfirmModal } from '../action-confirm-modal'

const item = (options?: IndicatorItem['options']): IndicatorItem => ({
  id: 'inbox-1',
  label: '0CB16A41D00000 · box 14',
  description: 'falha permanente',
  since: null,
  ageSeconds: null,
  severity: 'critico',
  details: [],
  actions: [],
  options
})

const cancelar: IndicatorAction = {
  key: 'cancel-on-device',
  label: 'Cancelar no equipamento',
  description: 'Cancela a encomenda no equipamento.',
  batch: true,
  destructive: true,
  available: true
}

const aceitar: IndicatorAction = {
  ...cancelar,
  key: 'accept-to-resident',
  label: 'Aceitar para outro morador',
  batch: false,
  params: [{ key: 'residentId', label: 'Morador' }]
}

const botao = (nome: string) =>
  screen
    .getAllByRole('button')
    .find((element) => element.textContent === nome) as HTMLButtonElement

describe('ActionConfirmModal', () => {
  it('ação destrutiva sem parâmetro pede confirmação e executa sem valores', () => {
    const onConfirm = jest.fn()
    render(
      appThemeWrapper(
        <ActionConfirmModal
          action={cancelar}
          items={[item()]}
          running={false}
          onConfirm={onConfirm}
          onClose={jest.fn()}
        />
      )
    )

    expect(screen.getByText('Item: 0CB16A41D00000 · box 14')).toBeTruthy()
    fireEvent.click(botao('Cancelar no equipamento'))

    expect(onConfirm).toHaveBeenCalledWith(undefined)
  })

  it('sem opção para o parâmetro, avisa e não deixa confirmar', () => {
    const onConfirm = jest.fn()
    render(
      appThemeWrapper(
        <ActionConfirmModal
          action={aceitar}
          items={[item({ residentId: [] })]}
          running={false}
          onConfirm={onConfirm}
          onClose={jest.fn()}
        />
      )
    )

    expect(
      screen.getByText('Não há opções de morador para este item.')
    ).toBeTruthy()
    expect(botao('Aceitar para outro morador').disabled).toBe(true)
  })

  it('com opções, só confirma depois de escolher', () => {
    render(
      appThemeWrapper(
        <ActionConfirmModal
          action={aceitar}
          items={[item({ residentId: [{ value: 'r-1', label: 'Maria' }] })]}
          running={false}
          onConfirm={jest.fn()}
          onClose={jest.fn()}
        />
      )
    )

    expect(botao('Aceitar para outro morador').disabled).toBe(true)
  })
})
