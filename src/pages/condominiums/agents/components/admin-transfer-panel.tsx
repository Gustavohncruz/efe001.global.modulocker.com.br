import type { FC } from 'react'
import { IconArrowsExchange, IconInfoCircle } from '@tabler/icons-react'
import { InfoBanner } from '@/components/common'
import { Select } from '@/components/form'
import { useTheme } from '@/theme'
import type { ICondoAgentAdmin } from '../../types'
import { toNewAdminDetail } from '../transformers'

interface SelectOption {
  value: string
  label: string
}

interface AdminTransferPanelProps {
  currentAdmin?: ICondoAgentAdmin
  currentAdminPhone?: string
  options: SelectOption[]
  loading?: boolean
  value: string
  onChange: (value: string) => void
  /** Detalhes do novo administrador selecionado. */
  detail: ReturnType<typeof toNewAdminDetail>
}

const Column: FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-1 flex-col gap-3">
      <span
        className="text-base font-semibold"
        style={{ color: theme.text.success }}
      >
        {title}
      </span>
      {children}
    </div>
  )
}

const DetailRow: FC<{ label: string; value?: string }> = ({
  label,
  value,
}) => {
  const { theme } = useTheme()
  return (
    <div className="text-sm" style={{ color: theme.text.secondary }}>
      <span className="font-semibold">{label}:</span> {value || '-'}
    </div>
  )
}

const AdminTransferPanel: FC<AdminTransferPanelProps> = ({
  currentAdmin,
  currentAdminPhone,
  options,
  loading,
  value,
  onChange,
  detail,
}) => {
  const { theme } = useTheme()

  const selectOptions = options.length
    ? options
    : [{ value: '', label: 'Não há agentes disponíveis' }]

  return (
    <div className="flex flex-col items-stretch gap-4 md:flex-row">
      <Column title="Administrador Atual">
        <div
          className="flex h-full flex-col items-center justify-center rounded-xl border p-4 text-center"
          style={{
            backgroundColor: theme.background.primary,
            borderColor: theme.border.secondary,
          }}
        >
          <span
            className="text-lg font-semibold"
            style={{ color: theme.text.primary }}
          >
            {currentAdmin?.name || '-'}
          </span>
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Telefone: {currentAdminPhone || '-'}
          </span>
        </div>
      </Column>

      <div className="flex items-center justify-center">
        <IconArrowsExchange
          size={32}
          style={{ color: theme.decoration.main }}
          className="rotate-90 md:rotate-0"
        />
      </div>

      <Column title="Novo Administrador">
        <Select
          placeholder="Selecione"
          value={value}
          options={selectOptions}
          loading={loading}
          onChange={onChange}
        />

        {detail ? (
          <div className="flex flex-col gap-1">
            <div
              className="flex items-center gap-1.5"
              style={{ color: theme.text.primary }}
            >
              <IconInfoCircle
                size={18}
                style={{ color: theme.decoration.main }}
              />
              <span className="text-base font-semibold">
                Detalhes do novo administrador:
              </span>
            </div>
            <DetailRow label="Nome" value={detail.name} />
            <DetailRow label="CPF" value={detail.documentLabel} />
            <DetailRow label="Telefone" value={detail.phoneLabel} />
            <DetailRow label="App Gestão" value={detail.useManagementAppLabel} />
            <DetailRow label="Suporte" value={detail.useSupportLabel} />
          </div>
        ) : (
          <InfoBanner>
            Somente serão listados os agentes com Telefone e CPF cadastrados, e
            App Gestão habilitado.
          </InfoBanner>
        )}
      </Column>
    </div>
  )
}

export { AdminTransferPanel }
