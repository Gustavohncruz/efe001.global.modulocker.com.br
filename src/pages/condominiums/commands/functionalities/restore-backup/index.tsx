import { useMemo, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { IconRestore } from '@tabler/icons-react'
import { DataTable, IconButton, Modal, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import {
  useGetDeviceUploadListService,
  useServicesCommands
} from '../../services'
import { DeviceAssetFileType, type DeviceAssetFile } from '../../types'
import { backupColumns, formatBackupDate } from './backup-columns'

const RestoreBackup: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  const { postDeviceRestore, commandsLoading } = useServicesCommands()
  const [restoreTarget, setRestoreTarget] = useState<DeviceAssetFile | null>(
    null
  )
  const {
    deviceUploadList,
    getDeviceUploadList,
    loadingDeviceUploadList,
    refreshingDeviceUploadList
  } = useGetDeviceUploadListService({
    serialNumber,
    type: DeviceAssetFileType.database
  })
  const fetchingDeviceUploadList =
    loadingDeviceUploadList || refreshingDeviceUploadList

  const backups: DeviceAssetFile[] = deviceUploadList?.data ?? []
  const columns = useMemo(() => backupColumns(theme), [theme])

  const handleConfirmRestore = () => {
    if (!restoreTarget) return

    postDeviceRestore({ serialNumber, fileId: restoreTarget.id }).then(() => {
      toast.success('Restauração enviada! O dispositivo vai reiniciar.')
      setRestoreTarget(null)
    })
  }

  return (
    <CommandPanel
      title="Restaurar Backup"
      loading={loadingDeviceUploadList}
      refreshing={refreshingDeviceUploadList}
      onAction={() => getDeviceUploadList()}
    >
      <div className="w-full">
        <DataTable
          columns={columns}
          data={backups}
          getRowKey={(backup) => backup.id}
          loading={fetchingDeviceUploadList}
          minWidth={760}
          emptyMessage="Nenhum backup armazenado."
          renderRowAction={(backup) => (
            <Tooltip text="Restaurar">
              <IconButton onClick={() => setRestoreTarget(backup)}>
                <IconRestore
                  size={20}
                  style={{ color: theme.decoration.main }}
                />
              </IconButton>
            </Tooltip>
          )}
        />
      </div>

      <Modal
        open={!!restoreTarget}
        title="Restaurar Backup"
        text={
          restoreTarget
            ? `Deseja realmente restaurar o backup "${restoreTarget.fileName}" de ${formatBackupDate(restoreTarget.createdAt)}? Os dados atuais do dispositivo serão substituídos e ele será reiniciado.`
            : undefined
        }
        size="md"
        confirmText="Restaurar"
        confirmDelaySecs={3}
        onClose={() => setRestoreTarget(null)}
        onConfirm={handleConfirmRestore}
        loading={commandsLoading}
      />
    </CommandPanel>
  )
}

export { RestoreBackup }
