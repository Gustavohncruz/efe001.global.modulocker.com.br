import { useMemo, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconEye } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { IPreEnrollSummary } from '../../types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface PreEnrollContextMenuProps {
  data: IPreEnrollSummary
  condominiumId: string
}

const PreEnrollContextMenu: FC<PreEnrollContextMenuProps> = ({
  data,
  condominiumId
}) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const items = useMemo(
    () => [
      {
        Icon: <IconEye size={14} />,
        label: 'Acompanhar',
        fn: () =>
          navigate(
            `/condominiums/condominiums/resident-enrolls/${condominiumId}/detail/${data.id}`,
            { state: { from: origin } }
          )
      }
    ],
    [condominiumId, data.id, navigate, origin]
  )

  return <RowOptions items={items} />
}

export { PreEnrollContextMenu }
