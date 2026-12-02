import type { FC } from 'react'
import dayjs from 'dayjs'
import { IconWebhook } from '@tabler/icons-react'
import {
  FieldCard,
  JsonViewer,
  SectionTitle,
  SideSheet
} from '@/components/common'
import type { IHookCall } from '@/pages/environment/types'

interface CallSheetProps {
  call?: IHookCall
  onClose: () => void
}

const CallSheet: FC<CallSheetProps> = ({ call, onClose }) => (
  <SideSheet
    open={!!call}
    title={call?.arg ? `Chamada · ${call.arg}` : 'Chamada'}
    subtitle={
      call ? dayjs(call.createdAt).format('DD/MM/YYYY HH:mm:ss') : undefined
    }
    icon={<IconWebhook size={22} />}
    size="lg"
    onClose={onClose}
  >
    {call && (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <SectionTitle title="Chamada" icon={<IconWebhook size={20} />} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldCard label="Rota" value={call.arg ?? '-'} />
            <FieldCard label="Origem" value={call.from ?? '-'} />
          </div>
        </div>
        <JsonViewer
          title="Payload recebido"
          data={JSON.stringify(call.data, null, 2)}
          copyable
        />
      </div>
    )}
  </SideSheet>
)

export { CallSheet }
