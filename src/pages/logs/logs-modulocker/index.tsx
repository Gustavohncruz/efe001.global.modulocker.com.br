import { FiltersProvider } from '@/contexts/filters-context'
import { ModulockerList } from './list'

const LogsModulocker = () => {
  return (
    <FiltersProvider>
      <ModulockerList />
    </FiltersProvider>
  )
}

export default LogsModulocker
