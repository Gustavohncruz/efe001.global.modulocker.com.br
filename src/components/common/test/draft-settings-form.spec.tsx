/* eslint-disable @typescript-eslint/no-explicit-any */

import { act, fireEvent, render, screen } from '@testing-library/react'
import { DraftSettingsForm } from '../draft-settings/form'
import { filterSettings } from '../draft-settings/filter'

jest.mock('@/components/form', () => ({
  Button: ({ label, type, disabled }: any) => (
    <button type={type} disabled={disabled}>
      {label}
    </button>
  ),
  Input: ({ name, disabled }: any) => {
    const { useField } = jest.requireActual('formik')
    const [field] = useField(name)
    return <input aria-label={name} disabled={disabled} {...field} />
  },
  Switch: ({ name }: any) => <input aria-label={name} />,
}))

jest.mock('@/theme', () => ({
  useTheme: () => ({
    theme: {
      text: { primary: '#000', opacity: '#999' },
      background: { primary: '#fff', secondary: '#eee' },
      border: { secondary: '#ccc' },
    },
  }),
}))

const list = [
  { key: 'MEDIA_VOLUME', value: '95', description: 'A010 — Volume da mídia' },
  { key: 'GUI_FREEZE_ARM_SECONDS', value: '30', description: 'A014 — Tempo de congelamento' },
]
const initialValues = { MEDIA_VOLUME: '95', GUI_FREEZE_ARM_SECONDS: '30' }

describe('filterSettings', () => {
  it('filtra pela descrição sem diferenciar acento nem caixa', () => {
    expect(filterSettings(list, 'MIDIA').map((item) => item.key)).toEqual(['MEDIA_VOLUME'])
  })

  it('devolve a lista inteira sem busca', () => {
    expect(filterSettings(list, '  ')).toHaveLength(2)
  })
})

describe('DraftSettingsForm', () => {
  it('mantém o envio no rodapé por padrão', () => {
    render(
      <DraftSettingsForm initialValues={initialValues} list={list} formSubmit={jest.fn()} />
    )

    expect(screen.getByText('Enviar')).toBeInTheDocument()
  })

  it('esconde o envio do rodapé e usa o id informado no formulário', () => {
    const { container } = render(
      <DraftSettingsForm
        initialValues={initialValues}
        list={list}
        formSubmit={jest.fn()}
        formId="f1"
        hideSubmit
      />
    )

    expect(screen.queryByText('Enviar')).not.toBeInTheDocument()
    expect(container.querySelector('form#f1')).toBeInTheDocument()
  })

  it('envia o valor editado mesmo quando a busca esconde a linha', async () => {
    const formSubmit = jest.fn()
    const onValuesChange = jest.fn()
    const { rerender } = render(
      <DraftSettingsForm
        initialValues={initialValues}
        list={list}
        formSubmit={formSubmit}
        onValuesChange={onValuesChange}
      />
    )

    fireEvent.change(screen.getByLabelText('MEDIA_VOLUME'), { target: { value: '50' } })
    expect(onValuesChange).toHaveBeenLastCalledWith({
      MEDIA_VOLUME: '50',
      GUI_FREEZE_ARM_SECONDS: '30',
    })

    rerender(
      <DraftSettingsForm
        initialValues={initialValues}
        list={list}
        formSubmit={formSubmit}
        onValuesChange={onValuesChange}
        search="A014"
      />
    )
    expect(screen.queryByLabelText('MEDIA_VOLUME')).not.toBeInTheDocument()

    await act(async () => {
      fireEvent.click(screen.getByText('Enviar'))
    })

    expect(formSubmit).toHaveBeenCalledWith(
      { MEDIA_VOLUME: '50', GUI_FREEZE_ARM_SECONDS: '30' },
      expect.anything()
    )
  })

  it('avisa quando nada corresponde à busca', () => {
    render(
      <DraftSettingsForm
        initialValues={initialValues}
        list={list}
        formSubmit={jest.fn()}
        search="xyz"
      />
    )

    expect(screen.getByText('Nenhuma configuração com "xyz".')).toBeInTheDocument()
  })

  it('desabilita a linha somente leitura', () => {
    render(
      <DraftSettingsForm
        initialValues={initialValues}
        list={[{ ...list[0], readOnly: true }, list[1]]}
        formSubmit={jest.fn()}
      />
    )

    expect(screen.getByLabelText('MEDIA_VOLUME')).toBeDisabled()
    expect(screen.getByLabelText('GUI_FREEZE_ARM_SECONDS')).toBeEnabled()
  })

  it('não envia com erro de validação e mantém a linha com erro visível na busca', async () => {
    const formSubmit = jest.fn()
    const validate = (values: Record<string, any>) =>
      values.MEDIA_VOLUME === 'abc'
        ? { MEDIA_VOLUME: 'Informe um número.' }
        : ({} as Record<string, string>)
    const props = {
      initialValues,
      list,
      formSubmit,
      validate,
    }
    const { rerender } = render(<DraftSettingsForm {...props} />)

    fireEvent.change(screen.getByLabelText('MEDIA_VOLUME'), {
      target: { value: 'abc' },
    })
    rerender(<DraftSettingsForm {...props} search="A014" />)

    await act(async () => {
      fireEvent.click(screen.getByText('Enviar'))
    })

    expect(formSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText('MEDIA_VOLUME')).toBeInTheDocument()
  })
})
