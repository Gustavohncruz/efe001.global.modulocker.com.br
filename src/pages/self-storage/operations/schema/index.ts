import * as Yup from 'yup'

/**
 * Schema do formulário de operação. O campo "Empresa" (owner) é obrigatório
 * apenas para contas backoffice, por isso o schema é construído com base nisso.
 */
export const buildOperationFormSchema = (isBackoffice: boolean) =>
  Yup.object({
    name: Yup.string().required('Nome é obrigatório').max(100, 'Nome muito longo'),
    operationMode: Yup.string().required('Modalidade é obrigatória'),
    owner: isBackoffice
      ? Yup.string().required('É obrigatório escolher uma empresa para a operação')
      : Yup.string(),
  })
