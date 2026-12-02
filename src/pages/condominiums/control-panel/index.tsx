import { FiltersProvider } from '@/contexts/filters-context'
import { ControlPanelList } from './list'

const CondoControlPanel = () => {
  return (
    <FiltersProvider>
      <ControlPanelList />
    </FiltersProvider>
  )
}

export default CondoControlPanel
