import { Divider, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { formatCNPJ, formatPhone } from '@/utils'
import type { IContractOwnerResponse } from '../../types'

const formatDocument = (value?: string) => {
  const digits = (value ?? '').replace(/\D/g, '')
  if (digits.length === 11) {
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
  }
  if (digits.length === 14) return formatCNPJ(digits)
  return value || '-'
}

const customColumns = () =>
  createTableColumns<IContractOwnerResponse>([
    {
      id: 'row',
      cell: ({ row }) => {
        const owner = row.original as IContractOwnerResponse
        return (
          <div className="grid grid-cols-12 gap-2 items-start">
            <TdItem
              attribute="Nome"
              value={owner.name || '-'}
              colProps="col-span-12"
            />

            <Divider />

            <TdItem
              attribute="Documento"
              value={formatDocument(owner.cpfCnpj)}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Telefone"
              value={formatPhone(owner.phone ?? '') || '-'}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="E-mail"
              value={owner.email || '-'}
              colProps="col-span-12 md:col-span-5"
            />
            <TdItem
              attribute="Situação"
              value={owner.state === 'active' ? 'Ativo' : 'Inativo'}
              colProps="col-span-12 md:col-span-2"
            />
          </div>
        )
      }
    }
  ])

export { customColumns }
