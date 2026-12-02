import { FiltersProvider } from '@/contexts/filters-context'
import { AgentsList } from './list'

const CondoAgents = () => {
  return (
    <FiltersProvider>
      <AgentsList />
    </FiltersProvider>
  )
}

export default CondoAgents
