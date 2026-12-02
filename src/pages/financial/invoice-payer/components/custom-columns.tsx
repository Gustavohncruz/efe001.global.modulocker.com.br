import { Divider, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { formatCNPJ, formatPhone } from '@/utils'
import type { IInvoicePayerResponse } from '../../types'

const formatDocument = (value?: string) => {
  const digits = (value ?? '').replace(/\D/g, '')
  if (digits.length === 11) {
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
  }
  if (digits.length === 14) return formatCNPJ(digits)
  return value || '-'
}

const customColumns = () =>
  createTableColumns<IInvoicePayerResponse>([
    {
      id: 'row',
      cell: ({ row }) => {
        const payer = row.original as IInvoicePayerResponse
        const isContractOwner =
          payer.contractOwner?.phone === payer.phone &&
          payer.contractOwner?.cpfCnpj === payer.cpfCnpj

        return (
          <div className="grid grid-cols-12 gap-2 items-start">
            <TdItem
              attribute="Nome"
              value={payer.name || '-'}
              colProps="col-span-12 md:col-span-3"
            />
            <TdItem
              attribute="Documento"
              value={formatDocument(payer.cpfCnpj)}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Telefone"
              value={formatPhone(payer.phone ?? '') || '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="E-mail"
              value={payer.email || '-'}
              colProps="col-span-12 md:col-span-3"
            />
            <TdItem
              attribute="Situação"
              value={payer.state === 'active' ? 'Ativo' : 'Inativo'}
              colProps="col-span-6 md:col-span-1"
            />
            <TdItem
              attribute="É a Locatária?"
              value={isContractOwner ? 'Sim' : 'Não'}
              colProps="col-span-6 md:col-span-1"
            />

            {!isContractOwner && (
              <>
                <Divider />
                <div className="col-span-12 text-sm font-semibold uppercase">
                  Dados da Locatária
                </div>
                <TdItem
                  attribute="Nome"
                  value={payer.contractOwner?.name || '-'}
                  colProps="col-span-12 md:col-span-4"
                />
                <TdItem
                  attribute="Documento"
                  value={formatDocument(payer.contractOwner?.cpfCnpj)}
                  colProps="col-span-6 md:col-span-3"
                />
              </>
            )}
          </div>
        )
      }
    }
  ])

export { customColumns }
