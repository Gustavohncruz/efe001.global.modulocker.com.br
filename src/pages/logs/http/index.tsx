import { FiltersProvider } from '@/contexts/filters-context'
import { HttpList } from './list'

const LogsHttp = () => {
  return (
    <FiltersProvider>
      <HttpList />
    </FiltersProvider>
  )
}

export default LogsHttp
