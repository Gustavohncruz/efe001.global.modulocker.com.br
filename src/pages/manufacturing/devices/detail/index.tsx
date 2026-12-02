import { useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import { IconDeviceFloppy } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  FieldCard,
  JsonViewer,
  RefreshButton,
  SelectSheet,
  type SelectSheetOption
} from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import {
  ManufacturedFlashState,
  boardTypeLabel,
  flashStateLabel
} from '../../types'
import { useServicesDeviceActions, useServicesGetDevice } from '../services'
import { FlashStateBadge } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'

const flashStateOptions: SelectSheetOption[] = Object.values(
  ManufacturedFlashState
).map((value) => ({
  value,
  title: flashStateLabel(value)
}))

const qrSrc = (qrBase64?: string) =>
  qrBase64
    ? qrBase64.startsWith('data:')
      ? qrBase64
      : `data:image/png;base64,${qrBase64}`
    : ''

const DevicesDetail = () => {
  const { theme } = useTheme()
  const { id } = useParams<{ id: string }>()

  const { device, getDevice, loadingDevice } = useServicesGetDevice(id)
  const { patchFlashState, updatingFlashState } = useServicesDeviceActions()

  const [newState, setNewState] = useState('')

  const onUpdateState = () => {
    if (!id || !newState) return
    toast
      .promise(
        patchFlashState(id, {
          flashState: newState as ManufacturedFlashState
        }),
        {
          loading: 'Atualizando...',
          success: 'Estado de gravação atualizado.'
        }
      )
      .then(() => {
        setNewState('')
        getDevice()
      })
  }

  const identityText = device?.identity
    ? JSON.stringify(device.identity, null, 2)
    : ''

  const detailHeader = childHeader(commonHeaders.manufacturing.devices, {
    title: device?.serial ? `Dispositivo · ${device.serial}` : 'Detalhes do Dispositivo',
    goBack: '/fabricacao/dispositivos',
    crumb: 'Dispositivos'
  })

  return (
    <ContentWrapper contentHeader={detailHeader}>
      <PageContent>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FlashStateBadge state={device?.flashState} />
          <RefreshButton onClick={() => getDevice()} loading={loadingDevice} />
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-2">
            <FieldCard label="Serial" value={device?.serial ?? '—'} />
            <FieldCard
              label="Tipo de placa"
              value={boardTypeLabel(device?.boardType)}
            />
            <FieldCard label="Operador" value={device?.operator || '—'} />
            <FieldCard label="Modelo da PCB" value={device?.pcbModel || '—'} />
            <FieldCard label="Firmware" value={device?.firmwareVersion || '—'} />
            <FieldCard
              label="Criado em"
              value={
                device?.createdAt
                  ? dayjs(device.createdAt).format('DD/MM/YYYY HH:mm')
                  : '—'
              }
            />
            <FieldCard
              label="Gravado em"
              value={
                device?.programmedAt
                  ? dayjs(device.programmedAt).format('DD/MM/YYYY HH:mm')
                  : '—'
              }
            />
            <FieldCard
              label="Provisionado em"
              value={
                device?.provisionedAt
                  ? dayjs(device.provisionedAt).format('DD/MM/YYYY HH:mm')
                  : '—'
              }
            />
          </div>

          <FieldCard
            label="QR de rastreabilidade"
            value={
              device?.qrBase64 ? (
                <img
                  src={qrSrc(device.qrBase64)}
                  alt={`QR ${device.serial}`}
                  className="mt-1 w-full max-w-55"
                  style={{ imageRendering: 'pixelated' }}
                />
              ) : (
                '—'
              )
            }
          />
        </div>

        <FieldCard
          label="Identidade"
          value={
            identityText ? (
              <JsonViewer data={identityText} />
            ) : (
              <span style={{ color: theme.text.opacity }}>—</span>
            )
          }
        />

        <div
          className="rounded-xl border p-4"
          style={{
            borderColor: theme.border.secondary,
            backgroundColor: theme.background.primary
          }}
        >
          <h2 className="text-base font-semibold">Estado de gravação</h2>
          <p className="mt-1 text-xs" style={{ color: theme.text.opacity }}>
            Normalmente atualizado pelo plugin de programação. Ajuste manual para
            correção operacional.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:max-w-xs">
              <SelectSheet
                value={newState}
                options={flashStateOptions}
                onChange={setNewState}
                icon={<IconDeviceFloppy size={18} />}
                sheetTitle="Selecionar estado"
                placeholder="Novo estado de gravação"
              />
            </div>
            <Button
              label="Aplicar"
              type="button"
              icon={<IconDeviceFloppy size={16} />}
              disabled={
                updatingFlashState ||
                !device ||
                !newState ||
                newState === device?.flashState
              }
              onClick={onUpdateState}
            />
          </div>
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export default DevicesDetail
