/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, type FC } from 'react'
import { type ColumnDef } from '@tanstack/react-table'
import { useServicesGetConnectionLog } from '../services'
import { CustomTable, RefreshButton } from '@/components/common'
import { ConnectionTimeline } from '@/components/common/connection-timeline'
import { customColumns } from './'

interface EventHistoryProps {
  mlId?: string | number
}

const EventHistory: FC<EventHistoryProps> = ({ mlId }) => {
  const {
    connectionLog,
    loadingConnectionLog,
    refreshingConnectionLog,
    getConnectionLog
  } = useServicesGetConnectionLog(mlId)
  const fetchingConnectionLog = loadingConnectionLog || refreshingConnectionLog

  const columns = useMemo<ColumnDef<any>[]>(
    () => (connectionLog?.length ? customColumns() : []),
    [connectionLog],
  )

  const dataConnTimeline = useMemo(() => {
    if (!connectionLog) return []
    return connectionLog
      .map((log) => ({
        date: log.createdAt,
        isConnected: log.isConnected,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }, [connectionLog])

  return (
    <>
      <div className="flex justify-end">
        <RefreshButton
          loading={fetchingConnectionLog}
          onClick={() => getConnectionLog()}
        />
      </div>
      <ConnectionTimeline list={dataConnTimeline} />
      <CustomTable
        columns={columns}
        data={connectionLog ?? []}
        loading={fetchingConnectionLog}
        paginated={false}
      />
    </>
  )
}

export { EventHistory }
