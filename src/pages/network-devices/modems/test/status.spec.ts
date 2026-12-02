import { formatBytes } from '../components/status'

/**
 * O consumo aparece no card, e o card é lido de relance. A escala tem que dizer a
 * grandeza sem obrigar ninguém a contar zeros.
 */
describe('formatBytes', () => {

  it('mantém bytes crus abaixo de 1 KB', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(999)).toBe('999 B')
  })

  it('sobe de escala até TB', () => {
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB')
    expect(formatBytes(3.4 * 1024 ** 3)).toBe('3.4 GB')
    expect(formatBytes(2 * 1024 ** 4)).toBe('2.0 TB')
  })

  it('usa uma casa abaixo de 10 e inteiro acima', () => {
    // 3,4 GB diz mais que 3 GB; 512 GB não ganha nada com a casa decimal.
    expect(formatBytes(3.4 * 1024 ** 3)).toBe('3.4 GB')
    expect(formatBytes(512 * 1024 ** 3)).toBe('512 GB')
  })

  it('não inventa número quando não há dado', () => {
    expect(formatBytes(null)).toBe('-')
    expect(formatBytes(undefined)).toBe('-')
    expect(formatBytes(NaN)).toBe('-')
  })
})
