import { useEffect, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { RefreshButton, ResultTable, SkeletonCard } from '@/components/common'
import { useServicesAtrioOperations } from '../../services'

const NetworkAdapters: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const [adapters, setAdapters] = useState<Record<string, unknown>[] | null>(
    null
  )
  const [loading, setLoading] = useState(false)

  const { readNetworkAdapters } = useServicesAtrioOperations()

  const readAdapters = () => {
    setLoading(true)
    toast
      .promise(readNetworkAdapters(serialNumber), {
        loading: 'Lendo os adaptadores de rede...',
        success: 'Adaptadores lidos.',
        error: (error: Error) => error.message
      })
      .then((result) => setAdapters(result?.adapters ?? []))
      .catch(() => undefined)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    readAdapters()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <RefreshButton onClick={readAdapters} loading={loading} />
      </div>

      {adapters === null ? (
        loading && <SkeletonCard mode="table" lineCount={4} />
      ) : (
        <ResultTable
          rows={adapters}
          emptyText="O equipamento não informou adaptadores."
        />
      )}
    </div>
  )
}

export { NetworkAdapters }
