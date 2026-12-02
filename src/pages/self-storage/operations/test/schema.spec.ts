import { ValidationError } from 'yup'
import { buildOperationFormSchema } from '../schema'

/**
 * @param isBackoffice monta o schema na variante da conta
 * @param values valores parciais do formulário a validar
 * @returns as mensagens de erro, agrupadas por campo
 */
const validate = async (
  isBackoffice: boolean,
  values: Record<string, unknown>
): Promise<Record<string, string[]>> => {
  try {
    await buildOperationFormSchema(isBackoffice).validate(values, {
      abortEarly: false,
    })
    return {}
  } catch (error) {
    const errors: Record<string, string[]> = {}
    ;(error as ValidationError).inner.forEach(({ path, message }) => {
      if (!path) return
      errors[path] = [...(errors[path] ?? []), message]
    })
    return errors
  }
}

const validValues = {
  name: 'Operação A',
  operationMode: '0',
  owner: 'owner-1_Empresa A',
}

describe('buildOperationFormSchema', () => {
  it('deve aceitar os valores completos', async () => {
    expect(await validate(true, validValues)).toEqual({})
  })

  it('deve exigir o nome', async () => {
    const errors = await validate(true, { ...validValues, name: '' })
    expect(errors.name).toContain('Nome é obrigatório')
  })

  it('deve limitar o nome a 100 caracteres', async () => {
    const errors = await validate(true, { ...validValues, name: 'a'.repeat(101) })
    expect(errors.name).toContain('Nome muito longo')
  })

  it('deve aceitar o nome com exatamente 100 caracteres', async () => {
    expect(
      await validate(true, { ...validValues, name: 'a'.repeat(100) })
    ).toEqual({})
  })

  it('deve exigir a modalidade', async () => {
    const errors = await validate(true, { ...validValues, operationMode: '' })
    expect(errors.operationMode).toContain('Modalidade é obrigatória')
  })

  it('deve exigir a empresa para backoffice', async () => {
    const errors = await validate(true, { ...validValues, owner: '' })
    expect(errors.owner).toContain(
      'É obrigatório escolher uma empresa para a operação'
    )
  })

  it('não deve exigir a empresa para as demais contas', async () => {
    expect(await validate(false, { ...validValues, owner: '' })).toEqual({})
  })
})
