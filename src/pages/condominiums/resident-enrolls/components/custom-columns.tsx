import { createTableColumns } from '@/helpers/createTbColumns'
import type { IPreEnrollSummary } from '../../types'
import { PreEnrollRow } from './pre-enroll-row'

const customColumns = () =>
  createTableColumns<IPreEnrollSummary>([
    {
      id: 'row',
      cell: ({ row }) => <PreEnrollRow preEnroll={row.original} />
    }
  ])

export { customColumns }
