import { FiltersProvider } from '@/contexts/filters-context'
import { MlswVenuesList } from './list'

// Locais de instalação: os eventos, feiras e shows por onde os Modulockers
// passam. Não confundir com "Eventos do sistema", que é telemetria.
const MlswVenues = () => {
  return (
    <FiltersProvider>
      <MlswVenuesList />
    </FiltersProvider>
  )
}

export default MlswVenues
