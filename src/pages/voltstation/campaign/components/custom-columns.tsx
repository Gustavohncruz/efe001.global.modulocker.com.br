import dayjs from 'dayjs'
import { IconCalendar, IconLock } from '@tabler/icons-react'
import {
  Accordion,
  CodeValue,
  Divider,
  StatusBadge,
  TdItem
} from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { IVoltsCampaignResponse } from '../../types'
import { CampaignMedia } from './campaign-media'
import { CampaignDevices } from './campaign-devices'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const campaign = row.original as IVoltsCampaignResponse

        const isActive = campaign.state === 'active'
        const hasMedia = Boolean(campaign.currentMedia)

        const devices = campaign.devices ?? []
        const lockedCount = devices.filter((device) => device.disabled).length

        const devicesLabel = `${devices.length} Dispositivo${
          devices.length !== 1 ? 's' : ''
        }`
        const lockedLabel = `${lockedCount} dispositivo${
          lockedCount !== 1 ? 's' : ''
        }`

        return (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-12 gap-3">
              <TdItem
                attribute="Descrição"
                value={campaign.description ?? '-'}
                colProps="col-span-12"
              />
              <Divider />
              {hasMedia && campaign.currentMedia && (
                <TdItem
                  attribute="Mídia"
                  value={
                    <CampaignMedia
                      mediaId={campaign.currentMedia.id}
                      name={campaign.currentMedia.originalName}
                      size={campaign.currentMedia.size}
                    />
                  }
                  colProps="col-span-12"
                />
              )}
              <TdItem
                attribute="Administrador"
                value={campaign.ownerName ?? '-'}
                colProps="col-span-12 sm:col-span-6 md:col-span-3"
              />
              <TdItem
                attribute="Data da Campanha"
                value={
                  <div className="flex items-center gap-1">
                    <IconCalendar size={16} />
                    {dayjs(campaign.startedAt).format('DD/MM/YYYY')}
                  </div>
                }
                colProps="col-span-6 sm:col-span-6 md:col-span-3"
              />
              <TdItem
                attribute="Dispositivos Bloqueados"
                value={
                  <div className="flex items-center gap-1">
                    <IconLock size={16} />
                    {lockedLabel}
                  </div>
                }
                colProps="col-span-6 sm:col-span-6 md:col-span-3"
              />
              <TdItem
                attribute="Código de Vinculação"
                value={
                  <CodeValue valueType="key">
                    {campaign.code ?? '- - - -'}
                  </CodeValue>
                }
                colProps="col-span-6 sm:col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="Status"
                value={
                  <StatusBadge tone={isActive ? 'success' : 'error'} dot>
                    {isActive ? 'Ativa' : 'Inativa'}
                  </StatusBadge>
                }
                colProps="col-span-6 sm:col-span-6 md:col-span-1"
              />
            </div>

            <hr className="opacity-50" />

            <Accordion title={devicesLabel}>
              <CampaignDevices devices={devices} />
            </Accordion>
          </div>
        )
      }
    }
  ])

export { customColumns }
