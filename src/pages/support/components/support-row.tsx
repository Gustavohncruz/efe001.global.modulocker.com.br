import { useState } from 'react'
import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import type { ISiteVisitData } from '../types'
import { EvidenceThumb } from './evidence-thumb'
import { ModalPhotoViewer } from './modal-photo-viewer'
import { useTheme } from '@/theme'

interface SupportRowProps {
  item: ISiteVisitData
  refetch?: () => void
}

const SupportRow = ({ item, refetch }: SupportRowProps) => {
  const [viewerOpen, setViewerOpen] = useState(false)
  const [startIndex, setStartIndex] = useState(0)

  const { theme } = useTheme()

  const picIds = item.pics ?? []

  const openViewer = (index: number) => {
    setStartIndex(index)
    setViewerOpen(true)
  }

  return (
    <>
      <div className="grid grid-cols-12 gap-2">
        <TdItem
          attribute="Modulocker"
          value={item.mlDescription ?? '-'}
          colProps="col-span-12 md:col-span-6"
        />
        <TdItem
          attribute="Data do Atendimento"
          value={dayjs(item.createdAt).format('DD/MM/YYYY HH:mm')}
          colProps="col-span-6 md:col-span-3"
        />
        <TdItem
          attribute="Técnico"
          value={item.author ?? '-'}
          colProps="col-span-6 md:col-span-3"
        />
        <TdItem
          attribute="Descrição"
          value={item.description ?? '-'}
          colProps="col-span-12"
        />

        {picIds.length > 0 && (
          <>
            <div className="col-span-12">
              <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
            </div>
            <TdItem
              attribute="Evidências"
              colProps="col-span-12"
              value={
                <div className="flex gap-2 pt-1">
                  {picIds.map((picId, idx) => (
                    <EvidenceThumb
                      key={picId}
                      picId={picId}
                      index={idx}
                      onOpen={openViewer}
                    />
                  ))}
                </div>
              }
            />
          </>
        )}
      </div>

      {viewerOpen && (
        <ModalPhotoViewer
          open={viewerOpen}
          picIds={picIds}
          startIndex={startIndex}
          onClose={() => setViewerOpen(false)}
          onDeleted={() => {
            setViewerOpen(false)
            refetch?.()
          }}
        />
      )}
    </>
  )
}

export { SupportRow }
