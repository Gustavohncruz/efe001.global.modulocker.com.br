import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { IconFileTypePdf, IconTrash } from '@tabler/icons-react'
import {
  CardList,
  Modal,
  RefreshButton,
  SectionTitle
} from '@/components/common'
import { Button } from '@/components/form'
import { FiltersProvider, useListingFilters } from '@/contexts/filters-context'
import type { IOcrCapture, IOcrDeleteOldestResponse } from '../../types'
import {
  useServicesDeleteOcrCaptures,
  useServicesGenerateOcrReport,
  useServicesGetOcrCaptureStats,
  useServicesGetOcrCaptures,
  useServicesOcrCaptureImages
} from '../services'
import { CaptureCard } from './capture-card'
import { CaptureDetail } from './capture-detail'
import { ModalDeleteOldest } from './modal-delete-oldest'
import { ModalOcrReport } from './modal-ocr-report'
import { OcrStats } from './ocr-stats'

interface OcrCapturesProps {
  serialNumber: string
}

const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`

const deletedMessage = ({ deleted }: IOcrDeleteOldestResponse) =>
  plural(deleted, 'captura excluída', 'capturas excluídas')

const OcrCapturesContent: FC<OcrCapturesProps> = ({ serialNumber }) => {
  const { activeFilters, setActiveOffsetFilter } = useListingFilters()

  const {
    captures,
    capturesInfo,
    getCaptures,
    loadingCaptures,
    refreshingCaptures
  } = useServicesGetOcrCaptures({
    serialNumber,
    offset: Number(activeFilters.offset) || 0,
    limit: Number(activeFilters.limit) || 0
  })

  const { stats, getStats, loadingStats, refreshingStats } =
    useServicesGetOcrCaptureStats(serialNumber)

  const { deleteCapture, deleteOldestCaptures, deleting } =
    useServicesDeleteOcrCaptures()

  const { generateReport, generatingReport } = useServicesGenerateOcrReport()

  const captureIds = useMemo(
    () => captures.map((capture) => capture.id),
    [captures]
  )
  const images = useServicesOcrCaptureImages(captureIds)

  const [detailTarget, setDetailTarget] = useState<IOcrCapture | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<IOcrCapture | null>(null)
  const [deleteOldestOpen, setDeleteOldestOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)

  const refreshAll = () => Promise.all([getCaptures(), getStats()])

  const handleConfirmDelete = () => {
    if (!deleteTarget) return

    toast
      .promise(deleteCapture(deleteTarget.id), {
        loading: 'Excluindo captura...',
        success: 'Captura removida com sucesso!',
        error: 'Falha ao remover a captura.'
      })
      .then(() => {
        setDeleteTarget(null)
        refreshAll()
      })
      .catch(() => undefined)
  }

  const handleDeleteOldest = (count: number) => {
    let partialFailure = ''

    toast
      .promise(
        deleteOldestCaptures({ serialNumber, count }).then((result) => {
          setDeleteOldestOpen(false)
          setActiveOffsetFilter(0)
          refreshAll()

          if (result.failed > 0) {
            partialFailure = `${deletedMessage(result)}; ${plural(result.failed, 'falha', 'falhas')} ao excluir.`
            throw result
          }

          return result
        }),
        {
          loading: 'Excluindo capturas...',
          success: (result) => `${deletedMessage(result)}.`,
          error: () => partialFailure || 'Falha ao excluir as capturas.'
        }
      )
      .catch(() => undefined)
  }

  const handleGenerateReport = (period: { from: string; to: string }) => {
    generateReport({ serialNumber, ...period })
      .then(() => setReportOpen(false))
      .catch(() => undefined)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-end gap-2">
          <Button
            label="Gerar relatório PDF"
            variant="outline"
            icon={<IconFileTypePdf size={18} />}
            disabled={!stats?.total}
            onClick={() => setReportOpen(true)}
          />
          <RefreshButton
            onClick={() => refreshAll()}
            loading={
              loadingCaptures ||
              loadingStats ||
              refreshingCaptures ||
              refreshingStats
            }
          />
        </div>
        <OcrStats stats={stats} loading={loadingStats} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionTitle
          title="Capturas"
          action={
            <Button
              label="Excluir capturas antigas"
              variant="outline"
              icon={<IconTrash size={18} />}
              disabled={!stats?.total}
              onClick={() => setDeleteOldestOpen(true)}
            />
          }
        />

        <CardList<IOcrCapture>
          data={captures}
          loading={loadingCaptures || refreshingCaptures}
          paginationInfo={capturesInfo}
          skeletonCount={Number(activeFilters.limit) || undefined}
          emptyMessage="Nenhuma captura de OCR para este Modulocker."
          columns={6}
          renderCard={(capture) => (
            <CaptureCard
              data={capture}
              imageUrl={images[capture.id]}
              onOpen={setDetailTarget}
              onDelete={setDeleteTarget}
            />
          )}
        />
      </div>

      <CaptureDetail
        capture={detailTarget}
        imageUrl={detailTarget ? images[detailTarget.id] : undefined}
        onClose={() => setDetailTarget(null)}
      />

      <Modal
        open={!!deleteTarget}
        title="Excluir captura"
        text="Confirma a exclusão desta captura de OCR?"
        confirmText="Excluir"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />

      <ModalOcrReport
        open={reportOpen}
        loading={generatingReport}
        onClose={() => setReportOpen(false)}
        onConfirm={handleGenerateReport}
      />

      <ModalDeleteOldest
        open={deleteOldestOpen}
        total={stats?.total ?? 0}
        loading={deleting}
        onClose={() => setDeleteOldestOpen(false)}
        onConfirm={handleDeleteOldest}
      />
    </div>
  )
}

const OcrCaptures: FC<OcrCapturesProps> = ({ serialNumber }) => (
  <FiltersProvider key={serialNumber} initialLimit={24} replaceHistory>
    <OcrCapturesContent serialNumber={serialNumber} />
  </FiltersProvider>
)

export { OcrCaptures }
