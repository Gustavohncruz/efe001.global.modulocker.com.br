import { useMemo } from 'react'
import { SkeletonCard, TdItem } from '@/components/common'
import { MESSAGES } from '@/constants/messages'
import { useTheme } from '@/theme'
import { useServicesGetConnStatus } from '../../services'
import { FuncContainerTitle } from '../view-components'

const CarrierConnectionViewer = ({
  serialNumber,
}: {
  serialNumber: string
}) => {
  const { connStatus, getConnStatus, loadingConnStatus } =
    useServicesGetConnStatus(serialNumber)

  const { theme } = useTheme()

  // O backend devolve o diagnóstico cru do modem: as chaves variam por
  // operadora, então a tela lista os pares como vierem.
  const status = useMemo(
    () => (connStatus ? Object.entries(connStatus) : []),
    [connStatus],
  )

  return (
    <FuncContainerTitle
      title="Conexão da Operadora"
      fn={getConnStatus}
      loading={loadingConnStatus}
    >
      {loadingConnStatus ? (
        <div className="flex flex-col gap-2">
          <SkeletonCard mode="card" lineCount={2} />
          <SkeletonCard mode="card" lineCount={2} />
        </div>
      ) : status.length ? (
        <div
          className="grid grid-cols-2 gap-2 rounded-xl border p-4 shadow-sm md:grid-cols-4"
          style={{
            backgroundColor: theme.background.primary,
            borderColor: theme.border.secondary,
          }}
        >
          {status.map(([key, value]) => (
            <TdItem
              key={key}
              attribute={key.toUpperCase()}
              value={value === null || value === '' ? '-' : String(value)}
              colProps="col-span-1"
            />
          ))}
        </div>
      ) : (
        <div
          className="p-8 text-center text-sm italic"
          style={{ color: theme.text.secondary }}
        >
          {MESSAGES.content.table}
        </div>
      )}
    </FuncContainerTitle>
  )
}

export { CarrierConnectionViewer }
