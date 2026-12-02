import { fixLatin1Utf8 } from '..'

describe('fixLatin1Utf8', () => {
  it('deve corrigir UTF-8 lido como Latin-1', () => {
    expect(fixLatin1Utf8('Ata CondomÃ­nio Meraki.pdf')).toBe(
      'Ata Condomínio Meraki.pdf'
    )
    expect(fixLatin1Utf8('ManutenÃ§Ã£o.pdf')).toBe('Manutenção.pdf')
  })

  it('deve devolver o texto intacto quando já está correto', () => {
    expect(fixLatin1Utf8('Ata Condomínio Meraki.pdf')).toBe(
      'Ata Condomínio Meraki.pdf'
    )
    expect(fixLatin1Utf8('contrato.pdf')).toBe('contrato.pdf')
  })

  it('deve devolver o texto intacto quando os bytes não formam UTF-8 válido', () => {
    expect(fixLatin1Utf8('SÃO PAULO.pdf')).toBe('SÃO PAULO.pdf')
    expect(fixLatin1Utf8('Ata Ã')).toBe('Ata Ã')
  })

  it('deve devolver o texto intacto quando há caractere fora de Latin-1', () => {
    expect(fixLatin1Utf8('Ã 中文.pdf')).toBe('Ã 中文.pdf')
  })

  it('deve lidar com string vazia', () => {
    expect(fixLatin1Utf8('')).toBe('')
  })
})
