import { fireEvent, render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { PhoneEntry } from '../components/phone-entry'

const renderEntry = () => {
  render(
    appThemeWrapper(
      <PhoneEntry layout="desktop" onSave={jest.fn()} onCancel={jest.fn()} />
    )
  )
  return screen.getByRole('textbox') as HTMLInputElement
}

describe('PhoneEntry', () => {
  it('remove o zero à esquerda do número colado', () => {
    const input = renderEntry()

    fireEvent.change(input, { target: { value: '011912349876' } })

    expect(input.value).toBe('(11) 91234-9876')
  })

  it('recusa o zero como primeiro dígito', () => {
    const input = renderEntry()

    fireEvent.change(input, { target: { value: '0' } })

    expect(input.value).toBe('')
  })
})
