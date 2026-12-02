import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { IconDeviceMobileShare } from '@tabler/icons-react'
import {
  DataTable,
  IconButton,
  Modal,
  RefreshButton,
  Tooltip
} from '@/components/common'
import { useTheme } from '@/theme'
import { useServicesApks } from '../../services'
import { apkColumns } from './device-columns'

const APK_DOWNLOAD_URL = `${process.env.BASE_URL}/apkdownload`

const Apk = ({ serialNumber }: { serialNumber: string }) => {
  const { theme } = useTheme()
  const [confirmFile, setConfirmFile] = useState<string | null>(null)

  const {
    apks,
    getApks,
    loadingApks,
    refreshingApks,
    updateApk,
    loadingUpdateApk
  } = useServicesApks()

  const columns = useMemo(() => apkColumns(theme), [theme])

  const handleUpdateApk = () => {
    if (!confirmFile) return
    toast
      .promise(
        updateApk({
          serialNumber,
          payload: {
            file: confirmFile,
            url: APK_DOWNLOAD_URL,
            scheduledDownloadDate: dayjs().format()
          }
        }),
        {
          loading: 'Enviando...',
          success: 'APK enviado com sucesso!',
          error: 'Erro ao enviar o APK.'
        }
      )
      .catch(() => undefined)
      .finally(() => setConfirmFile(null))
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <RefreshButton
          onClick={getApks}
          loading={loadingApks || refreshingApks}
        />
      </div>

      <DataTable
        columns={columns}
        data={apks}
        getRowKey={(apk) => apk.id}
        loading={loadingApks}
        paginated={false}
        emptyMessage="Nenhum APK disponível."
        renderRowAction={(apk) => (
          <Tooltip text="Enviar para o equipamento">
            <IconButton onClick={() => setConfirmFile(apk.file)}>
              <IconDeviceMobileShare size={18} />
            </IconButton>
          </Tooltip>
        )}
      />

      <Modal
        open={!!confirmFile}
        title="Enviar APK"
        text="Tem certeza que deseja enviar o APK para o equipamento?"
        confirmText="Confirmar"
        onConfirm={handleUpdateApk}
        onClose={() => setConfirmFile(null)}
        loading={loadingUpdateApk}
      />
    </div>
  )
}

export { Apk }
