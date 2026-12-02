import { FiltersProvider } from '@/contexts/filters-context'
import { AuditList } from './list'

const LogsAudit = () => {
  return (
    <FiltersProvider>
      <AuditList />
    </FiltersProvider>
  )
}

export default LogsAudit
