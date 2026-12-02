import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconBuildingCommunity } from '@tabler/icons-react'
import { SelectSheet } from '@/components/common'
import { condoDashboardPath } from '../../helpers'
import { useServicesCondoList } from '../../helpers/condo-options'
import { CONDO_SELECTOR_PARAM, condoModulockerOptions } from '../helpers'

interface CondoDashboardSelectorProps {
  condoId?: string
}

const CondoDashboardSelector = ({ condoId }: CondoDashboardSelectorProps) => {
  const navigate = useNavigate()
  const { condos, loadingCondos } = useServicesCondoList()

  const condoOptions = useMemo(() => condoModulockerOptions(condos), [condos])

  const handleChange = (id: string) => {
    const condo = condos.find((item) => item.id === id)
    if (!condo || id === condoId) return
    navigate(`${condoDashboardPath(condo)}?${CONDO_SELECTOR_PARAM}`, {
      replace: !!condoId
    })
  }

  return (
    <div className="w-full md:w-1/2">
      <SelectSheet
        value={condoId ?? ''}
        options={condoOptions}
        onChange={handleChange}
        icon={<IconBuildingCommunity size={22} />}
        sheetTitle="Selecionar Condomínio"
        placeholder="Selecione um condomínio"
        searchPlaceholder="Buscar por nome ou descrição..."
        countLabel={(total) => `${total} condomínios disponíveis`}
        emptyText="Nenhum condomínio encontrado"
        loading={loadingCondos}
      />
    </div>
  )
}

export { CondoDashboardSelector }
