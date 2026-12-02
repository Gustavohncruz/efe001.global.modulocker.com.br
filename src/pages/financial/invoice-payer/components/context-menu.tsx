import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconZoomScan } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { MenuItem } from '@/components/common/table/row-options'
import type { IInvoicePayerResponse } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface InvoicePayerContextMenuProps {
  data: IInvoicePayerResponse
  refetch?: () => void
}

const InvoicePayerContextMenu = ({ data }: InvoicePayerContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = useMemo<MenuItem[]>(
    () => [
      {
        Icon: <IconZoomScan size={14} />,
        label: 'Detalhes',
        fn: () => navigate(data.id, { state: { from: origin } })
      }
    ],
    [data.id, navigate, origin]
  )

  return <RowOptions items={items} />
}

export { InvoicePayerContextMenu }
