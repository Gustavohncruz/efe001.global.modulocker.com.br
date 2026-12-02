import { FiltersProvider } from '@/contexts/filters-context'
import { IntegratorMetricsList } from './list'

/**
 * A janela e a aba valem para a tela inteira, então sobrevivem à troca dos
 * filtros de cada aba. O histórico é substituído a cada mudança: o voltar do
 * navegador sai da tela, em vez de desfazer filtro por filtro.
 */
const IntegratorMetricsPage = () => (
  <FiltersProvider
    replaceHistory
    preservedFilterKeys={['aba', 'janela']}
    defaultFilters={{ aba: 'geral', janela: '24h' }}
  >
    <IntegratorMetricsList />
  </FiltersProvider>
)

export default IntegratorMetricsPage
