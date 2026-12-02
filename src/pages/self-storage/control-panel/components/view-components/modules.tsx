import { EmptyState, FieldCard, StatusBadge } from '@/components/common'
import type { IGvModule } from '../../types'

const SKELETON_MODULES = 3

interface ModulesProps {
  modules?: IGvModule[]
  loading?: boolean
}

const Modules = ({ modules, loading }: ModulesProps) => {
  if (!loading && !modules?.length)
    return <EmptyState message="O equipamento não informou módulos." />

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {loading
        ? Array.from({ length: SKELETON_MODULES }, (_, index) => (
            <FieldCard key={index} label="Módulo" value={null} loading />
          ))
        : modules?.map(({ address, isAlive }) => (
            <FieldCard
              key={address}
              label={`Módulo ${address}`}
              value={
                <StatusBadge dot tone={isAlive ? 'success' : 'error'}>
                  {isAlive ? 'Online' : 'Offline'}
                </StatusBadge>
              }
            />
          ))}
    </div>
  )
}

export { Modules }
