import { FiltersProvider } from '@/contexts/filters-context'
import { MlswSystemEventsList } from './list'

// Telemetria do equipamento — não confundir com "Locais de instalação", que é o
// cadastro de feiras e shows por onde os Modulockers passam.
const MlswSystemEvents = () => {
  return (
    <FiltersProvider>
      <MlswSystemEventsList />
    </FiltersProvider>
  )
}

export default MlswSystemEvents
