import dayjs from 'dayjs'
import { CodeValue, FieldCard } from '@/components/common'
import type { ILegacyMaintenanceModulocker } from '../../types'

const formatDateTime = (value?: string | null) =>
  value && dayjs(value).isValid()
    ? dayjs(value).format('DD/MM/YYYY HH:mm:ss')
    : '-'

export const MaintenanceSummary = ({
  data
}: {
  data: ILegacyMaintenanceModulocker
}) => (
  <div className="grid w-full grid-cols-12 gap-3 self-center lg:w-4/5">
    <div className="col-span-6 md:col-span-2">
      <FieldCard label="ID" value={data.legacyId} />
    </div>
    <div className="col-span-6 md:col-span-3">
      <FieldCard label="Site" value={data.condo?.site || '-'} />
    </div>
    <div className="col-span-12 md:col-span-7">
      <FieldCard
        label="UUID"
        value={<CodeValue valueType="copy">{data.id.toUpperCase()}</CodeValue>}
      />
    </div>
    <div className="col-span-12 md:col-span-4">
      <FieldCard label="Instalação" value={formatDateTime(data.installedAt)} />
    </div>
    <div className="col-span-12 md:col-span-4">
      <FieldCard label="Ativação" value={formatDateTime(data.activatedAt)} />
    </div>
    <div className="col-span-12 md:col-span-4">
      <FieldCard
        label="Desinstalação"
        value={formatDateTime(data.uninstalledAt)}
      />
    </div>
  </div>
)
