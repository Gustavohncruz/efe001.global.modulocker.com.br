/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo } from 'react'
import { CustomTable } from '@/components/common'
import { useServicesCommandCenter } from '../../../services'
import { FuncContainerTitle } from '../../view-components'
import type { ColumnDef } from '@tanstack/react-table'
import { customColumns } from './custom-columns'

const ActiveTransactionListViewer = ({
  serialNumber,
}: {
  serialNumber: string
}) => {
  const { listTransactions, postListTransactions, loadingListTransactions } =
    useServicesCommandCenter()

  const list = useMemo(
    () => listTransactions?.payload?.transactions,
    [listTransactions],
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (list?.length ? customColumns() : []),
    [list],
  )

  const handlePostTransactions = () => {
    postListTransactions(serialNumber)
  }

  useEffect(() => {
    handlePostTransactions()
  }, [])
  return (
    <FuncContainerTitle
      title="Lista de Transações Ativas"
      fn={handlePostTransactions}
      loading={loadingListTransactions}
    >
      <CustomTable
        columns={columns}
        data={list ?? []}
        loading={loadingListTransactions}
        paginated={false}
      />
    </FuncContainerTitle>
  )
}

export { ActiveTransactionListViewer }
