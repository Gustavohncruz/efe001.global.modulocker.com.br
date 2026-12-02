import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import { IconCpu, IconTool } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { FieldCard, RefreshButton } from '@/components/common'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import { boardTypeLabel } from '../../types'
import { useServicesBatchActions, useServicesGetBatch } from '../services'
import { BoardTypeBadge } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'

const BatchDetail = () => {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const { batch, getBatch, loadingBatch } = useServicesGetBatch(id)
  const { postSeedDevices, seeding } = useServicesBatchActions()

  const [quantity, setQuantity] = useState('')
  const [firmwareVersion, setFirmwareVersion] = useState('')
  const [qtyError, setQtyError] = useState<string | undefined>()

  const onSeed = () => {
    if (!id) return
    const qty = Number(quantity)
    if (!quantity || !Number.isInteger(qty) || qty < 1 || qty > 5000) {
      setQtyError('Informe uma quantidade entre 1 e 5000')
      return
    }
    setQtyError(undefined)
    toast
      .promise(
        postSeedDevices(id, {
          quantity: qty,
          ...(firmwareVersion.trim()
            ? { firmwareVersion: firmwareVersion.trim() }
            : {})
        }),
        {
          loading: 'Gerando dispositivos...',
          success: (created) => `${created?.length ?? qty} dispositivo(s) gerado(s).`
        }
      )
      .then(() => {
        setQuantity('')
        setFirmwareVersion('')
        getBatch()
      })
  }

  const detailHeader = childHeader(commonHeaders.manufacturing.batch, {
    title: batch ? `Lote · ${boardTypeLabel(batch.boardType)}` : 'Detalhes do Lote',
    goBack: '/fabricacao/lotes',
    crumb: 'Lotes'
  })

  return (
    <ContentWrapper contentHeader={detailHeader}>
      <PageContent>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <BoardTypeBadge boardType={batch?.boardType} />
          <div className="flex items-center gap-2">
            <RefreshButton onClick={() => getBatch()} loading={loadingBatch} />
            <Button
              label="Ver dispositivos"
              variant="outline"
              icon={<IconCpu size={16} />}
              onClick={() => navigate('/fabricacao/dispositivos')}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <FieldCard label="Tipo de placa" value={boardTypeLabel(batch?.boardType)} />
          <FieldCard label="Operador" value={batch?.operator || '—'} />
          <FieldCard label="Modelo da PCB" value={batch?.pcbModel || '—'} />
          <FieldCard
            label="Planejado"
            value={batch ? String(batch.plannedQty ?? 0) : '—'}
          />
          <FieldCard
            label="Produzido"
            value={batch?.producedQty != null ? String(batch.producedQty) : '—'}
          />
          <FieldCard
            label="Fabricado em"
            value={
              batch?.manufacturedAt
                ? dayjs(batch.manufacturedAt).format('DD/MM/YYYY')
                : '—'
            }
          />
          <FieldCard
            label="Criado em"
            value={
              batch?.createdAt
                ? dayjs(batch.createdAt).format('DD/MM/YYYY HH:mm')
                : '—'
            }
          />
        </div>

        <FieldCard label="Observações" value={batch?.notes || '—'} />

        <div
          className="rounded-xl border p-4"
          style={{
            borderColor: theme.border.secondary,
            backgroundColor: theme.background.primary
          }}
        >
          <div className="flex items-center gap-2">
            <IconTool size={18} />
            <h2 className="text-base font-semibold">Gerar dispositivos</h2>
          </div>
          <p className="mt-1 text-xs" style={{ color: theme.text.opacity }}>
            Aloca N identidades (serial + UUID + QR) para este lote. A gravação da
            flash é feita depois, na tela de dispositivos.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-3">
              <Input
                name="quantity"
                label="Quantidade"
                type="number"
                min={1}
                max={5000}
                placeholder="Ex.: 50"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
              {qtyError && (
                <span
                  className="mt-1 block text-xs"
                  style={{ color: theme.text.error ?? theme.decoration.main }}
                >
                  {qtyError}
                </span>
              )}
            </div>
            <div className="sm:col-span-5">
              <Input
                name="firmwareVersion"
                label="Versão de firmware (opcional)"
                placeholder="Ex.: 1.2.3"
                maxLength={64}
                value={firmwareVersion}
                onChange={(e) => setFirmwareVersion(e.target.value)}
              />
            </div>
            <div className="sm:col-span-3">
              <Button
                label="Gerar"
                type="button"
                icon={<IconTool size={16} />}
                fullWidth
                disabled={seeding || !batch}
                onClick={onSeed}
              />
            </div>
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default BatchDetail
