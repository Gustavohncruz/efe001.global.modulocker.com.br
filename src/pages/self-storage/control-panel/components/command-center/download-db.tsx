import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { IconDownload } from '@tabler/icons-react'
import {
  DataTable,
  IconButton,
  Modal,
  RefreshButton,
  Tooltip
} from '@/components/common'
import { useTheme } from '@/theme'
import { useServicesDeviceDatabases } from '../../services'
import { databaseColumns } from './device-columns'

interface DownloadDbProps {
  serialNumber: string
  mlId?: string
}

const DownloadDb = ({ serialNumber, mlId }: DownloadDbProps) => {
  const { theme } = useTheme()
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const {
    databases,
    getDatabases,
    loadingDatabases,
    refreshingDatabases,
    downloadDb,
    loadingDownloadDb
  } = useServicesDeviceDatabases(mlId)

  const columns = useMemo(() => databaseColumns(theme), [theme])

  const handlePushToTablet = () => {
    if (!confirmId) return
    toast
      .promise(downloadDb({ serialNumber, fileId: confirmId }), {
        loading: 'Enviando...',
        success: 'Banco de dados enviado para o tablet com sucesso!',
        error: 'Erro ao enviar o banco de dados.'
      })
      .catch(() => undefined)
      .finally(() => setConfirmId(null))
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <RefreshButton
          onClick={getDatabases}
          loading={loadingDatabases || refreshingDatabases}
          refreshOff={!mlId}
        />
      </div>

      <DataTable
        columns={columns}
        data={databases}
        getRowKey={(database) => database.id}
        loading={loadingDatabases}
        paginated={false}
        emptyMessage="Nenhum banco de dados disponível."
        renderRowAction={(database) => (
          <Tooltip text="Enviar para o tablet">
            <IconButton onClick={() => setConfirmId(database.id)}>
              <IconDownload size={18} />
            </IconButton>
          </Tooltip>
        )}
      />

      <Modal
        open={!!confirmId}
        title="Download do banco de dados"
        text="Confirma o envio do banco de dados para o tablet?"
        confirmText="Confirmar"
        onConfirm={handlePushToTablet}
        onClose={() => setConfirmId(null)}
        loading={loadingDownloadDb}
      />
    </div>
  )
}

export { DownloadDb }
