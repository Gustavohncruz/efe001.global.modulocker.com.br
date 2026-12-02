import type { FC, ReactNode } from 'react'
import { IconBolt, IconPhone, IconSend, IconUser } from '@tabler/icons-react'
import { Select } from '@/components/form'
import { useTheme } from '@/theme'
import { formatPhone } from '@/utils'
import type { IVoltsOwnersResponse } from '../../types'

interface AdminPanelProps {
  title: string
  icon: ReactNode
  /** Nome do campo Formik controlado pelo Select. */
  name: string
  label: string
  options: { value: string; label: string }[]
  loading?: boolean
  selectedOwner?: IVoltsOwnersResponse
  onCreateNew?: () => void
}

const AdminPanel: FC<AdminPanelProps> = ({
  title,
  icon,
  name,
  label,
  options,
  loading = false,
  selectedOwner,
  onCreateNew
}) => {
  const { theme } = useTheme()

  const devicesCount = selectedOwner?.voltstations?.length ?? 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span style={{ color: theme.decoration.main }}>{icon}</span>
        <span
          className="text-lg font-semibold"
          style={{ color: theme.text.primary }}
        >
          {title}
        </span>
      </div>

      <Select
        name={name}
        label={label}
        options={options}
        searchable
        loading={loading}
        required
      />

      {selectedOwner && (
        <div
          className="flex flex-col gap-3 rounded-xl border p-4"
          style={{
            backgroundColor: theme.background.primary,
            borderColor: theme.border.secondary
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: theme.decoration.opacity,
                color: theme.decoration.main
              }}
            >
              <IconUser size={24} />
            </div>
            <div className="min-w-0">
              <div
                className="truncate font-semibold"
                style={{ color: theme.text.primary }}
                title={selectedOwner.name}
              >
                {selectedOwner.name}
              </div>
              <div
                className="inline-flex items-center gap-1.5 text-sm"
                style={{ color: theme.text.secondary }}
              >
                <IconPhone size={15} />
                {formatPhone(selectedOwner.phone)}
              </div>
            </div>
          </div>

          <div
            className="flex items-center justify-between border-t pt-3"
            style={{ borderColor: theme.border.secondary }}
          >
            <span
              className="inline-flex items-center gap-2 text-xs uppercase"
              style={{ color: theme.text.opacity }}
            >
              <IconBolt size={16} />
              Equipamentos
            </span>
            <span
              className="text-sm font-medium"
              style={{ color: theme.text.primary }}
            >
              {devicesCount}{' '}
              {devicesCount === 1 ? 'dispositivo' : 'dispositivos'}
            </span>
          </div>
        </div>
      )}

      {onCreateNew && (
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-semibold"
          style={{ color: theme.decoration.main }}
          onClick={onCreateNew}
        >
          <IconSend size={14} />
          Criar novo administrador
        </button>
      )}
    </div>
  )
}

export { AdminPanel }
