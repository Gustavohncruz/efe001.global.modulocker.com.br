/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { ConnectionTimeline, CustomTable } from '@/components/common'
import { useServicesGetConnLogs } from '../../../services'
import { FuncContainerTitle } from '../../view-components'
import { customColumns } from './custom-columns'

const ConnectionDetailsViewer = ({ mlId }: { mlId: string }) => {
  const { connLogs, loadingConnLogs, getConnLogs } =
    useServicesGetConnLogs(mlId)

  const columns = useMemo<ColumnDef<any>[]>(
    () => (connLogs?.length ? customColumns() : []),
    [connLogs],
  )

  const dataConnTimeline = useMemo(() => {
    if (!connLogs) return []
    return connLogs
      ?.map((log: any) => ({
        date: log.createdAt,
        isConnected: log.isConnected,
      }))
      ?.sort(
        (a: any, b: any) =>
          new Date(a.date).getTime() - new Date(b.date).getTime(),
      )
  }, [connLogs])

  const loading = useMemo(() => loadingConnLogs, [loadingConnLogs])
  return (
    <FuncContainerTitle
      title="Histórico de Conexão"
      fn={getConnLogs}
      loading={loading}
    >
      <ConnectionTimeline list={dataConnTimeline} />
      <CustomTable
        columns={columns}
        data={connLogs ?? []}
        loading={loading}
        paginated={false}
      />
    </FuncContainerTitle>
  )
}

export { ConnectionDetailsViewer }
