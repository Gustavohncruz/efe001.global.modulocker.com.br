import { FiltersProvider } from '@/contexts/filters-context'
import {
  janelaDesde,
  PERIODO_FILTER_KEY,
  PERIODO_PADRAO
} from '../helpers'
import { MessagesList } from './list'

// Pelo menu a tela abre já recortada nas últimas 24h — e o período é um
// recorte da tela inteira, então continua valendo mesmo quando o usuário
// aplica ou limpa os filtros avançados. Vindo do dashboard, a janela do
// indicador chega na URL e vence o padrão.
const WppMessagesPage = () => (
  <FiltersProvider
    preservedFilterKeys={[PERIODO_FILTER_KEY]}
    defaultFilters={{ [PERIODO_FILTER_KEY]: janelaDesde(PERIODO_PADRAO) }}
  >
    <MessagesList />
  </FiltersProvider>
)

export default WppMessagesPage
