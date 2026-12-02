import { sectionDisplayLabel } from '../helpers'

describe('sectionDisplayLabel', () => {
  it('remove o trecho entre parênteses', () => {
    expect(sectionDisplayLabel('WhatsApp (Twilio)')).toBe('WhatsApp')
  })

  it('remove parênteses no meio e mais de um trecho', () => {
    expect(sectionDisplayLabel('Reenvio (auto) de mensagens (v2)')).toBe(
      'Reenvio de mensagens'
    )
  })

  it('mantém o nome sem parênteses', () => {
    expect(sectionDisplayLabel('Armazenamento')).toBe('Armazenamento')
  })

  it('mantém o original quando só há parênteses', () => {
    expect(sectionDisplayLabel('(interno)')).toBe('(interno)')
  })

  it.each([
    ['Gerais', 'Gerais'],
    ['WhatsApp', 'WhatsApp'],
    ['Twilio', 'Twilio'],
    ['Meta', 'Meta'],
    ['Aplicações do FCM', 'Aplic. FCM'],
    ['Reenvio automático de WhatsApp', 'Reenvio autom.'],
    ['Armazenamento', 'Armazenamento'],
    ['SMS', 'SMS'],
    ['Insights de WhatsApp', 'Insights'],
    ['Status do parque', 'Parque']
  ])('exibe "%s" como "%s"', (label, expected) => {
    expect(sectionDisplayLabel(label)).toBe(expected)
  })

  it('aplica o de-para depois de remover os parênteses', () => {
    expect(sectionDisplayLabel('Status do parque (provedor)')).toBe('Parque')
  })
})
