import { Divider, StatusBadge, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { Theme } from '@/theme'
import type { IProfileWithResources } from '../../types'

const customColumns = (theme: Theme) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const profile = row.original as IProfileWithResources
        const active = profile.state === 'active'
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Perfil"
              value={profile.name}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Tipo"
              value={profile.type?.toUpperCase()}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Descrição"
              value={profile.description}
              colProps="col-span-12 md:col-span-5"
            />
            <TdItem
              attribute="Situação"
              value={
                <StatusBadge dot tone={active ? 'success' : 'default'}>
                  {active ? 'Ativo' : 'Inativo'}
                </StatusBadge>
              }
              colProps="col-span-6 md:col-span-2"
            />
            <Divider />
            <div
              className="col-span-12 text-xs uppercase"
              style={{ color: theme.text.opacity }}
            >
              <span style={{ color: theme.text.primary }}>Resources: </span>
              {profile.resources.map((resource) => resource.name).join(', ') ||
                '-'}
            </div>
          </div>
        )
      }
    }
  ])

export { customColumns }
