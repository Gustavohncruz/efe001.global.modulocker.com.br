import dayjs from 'dayjs'
import { IconCpu, IconDeviceDesktop, IconLock } from '@tabler/icons-react'
import {
  StatusBadge,
  Tooltip,
  type DataTableColumn
} from '@/components/common'
import type { Theme } from '@/theme'
import type { ISettingTemplate } from '@/pages/condominiums/types'

const STATE_LABEL: Record<string, string> = {
  active: 'Ativo',
  inactive: 'Inativo',
  toDeleteLater: 'Para exclusão',
  locked: 'Bloqueado'
}

export const settingsTemplateColumns = (
  theme: Theme
): DataTableColumn<ISettingTemplate>[] => [
  {
    id: 'key',
    header: 'Chave',
    width: 240,
    cell: (setting) => (
      <div className="flex flex-col">
        <span className="font-mono font-semibold break-all">
          {setting.key || '-'}
        </span>
        <span
          className="font-mono text-xs"
          style={{ color: theme.text.opacity }}
        >
          {setting.code || '-'}
        </span>
      </div>
    )
  },
  {
    id: 'description',
    header: 'Descrição',
    cell: (setting) => setting.description || '-'
  },
  {
    id: 'deviceType',
    header: 'Dispositivo / Tipo',
    width: 160,
    cell: (setting) => (
      <div className="flex flex-col">
        <span className="whitespace-nowrap">{setting.deviceType || '-'}</span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {setting.type || '-'}
        </span>
      </div>
    )
  },
  {
    id: 'defaultValue',
    header: 'Valor padrão',
    width: 160,
    cell: (setting) => (
      <span className="font-mono break-all">
        {setting.isSecret ? '••••••' : setting.defaultValue || '-'}
      </span>
    )
  },
  {
    id: 'flags',
    header: 'Editável / Secreto',
    width: 200,
    cell: (setting) => {
      const editable = [
        setting.frontendEditable && {
          label: 'Editável no frontend',
          Icon: IconDeviceDesktop
        },
        setting.deviceEditable && {
          label: 'Editável no dispositivo',
          Icon: IconCpu
        }
      ].filter(Boolean) as { label: string; Icon: typeof IconCpu }[]

      if (!editable.length && !setting.isSecret) return '-'

      return (
        <div className="flex flex-wrap items-center gap-2">
          {editable.map(({ label, Icon }) => (
            <Tooltip key={label} text={label}>
              <Icon
                size={20}
                aria-label={label}
                style={{ color: theme.decoration.main }}
              />
            </Tooltip>
          ))}
          {setting.isSecret && (
            <Tooltip text="Secreto">
              <IconLock
                size={20}
                aria-label="Secreto"
                style={{ color: theme.decoration.main }}
              />
            </Tooltip>
          )}
        </div>
      )
    }
  },
  {
    id: 'state',
    header: 'Estado',
    width: 120,
    align: 'center',
    cell: (setting) => (
      <StatusBadge tone={setting.state === 'active' ? 'success' : 'default'} dot>
        {STATE_LABEL[setting.state] ?? (setting.state || '-')}
      </StatusBadge>
    )
  },
  {
    id: 'createdAt',
    header: 'Criado em',
    width: 150,
    cell: (setting) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {setting.createdAt
          ? dayjs(setting.createdAt).format('DD/MM/YYYY HH:mm')
          : '-'}
      </span>
    )
  }
]
