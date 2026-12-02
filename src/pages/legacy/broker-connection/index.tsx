import { useParams } from 'react-router-dom'
import { FiltersProvider } from '@/contexts/filters-context'
import { BrokerConnectionList } from './list'

const LegacyBrokerConnection = () => {
  // A rota `/legacy/brokerconnection/:serialNumber` já abre filtrada no
  // modulocker de origem (ex.: vindo do menu da listagem legada).
  const { serialNumber } = useParams()

  return (
    <FiltersProvider
      defaultFilters={{
        'order[desc]': 'createdAt',
        ...(serialNumber && { 'serialNumber[in]': serialNumber }),
      }}
    >
      <BrokerConnectionList />
    </FiltersProvider>
  )
}

export default LegacyBrokerConnection
