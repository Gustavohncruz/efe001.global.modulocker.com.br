import { resolveFunctionality } from '../components/functionalities'

jest.mock('../components/functionalities/draft-settings', () => ({
  DraftSettingsViewer: () => <div>DraftSettings</div>,
}))

jest.mock('../components/functionalities/net-adapt-stat', () => ({
  NetAdaptStatViewer: () => <div>NetAdaptStat</div>,
}))

jest.mock('../components/functionalities/box-normalize', () => ({
  BoxNormalizeViewer: () => <div>BoxNormalize</div>,
}))

jest.mock('../components/functionalities/list-db', () => ({
  ListDbViewer: () => <div>ListDB</div>,
}))

jest.mock('../components/functionalities/carrier-data', () => ({
  CarrierDataViewer: () => <div>CarrierData</div>,
}))

jest.mock('../components/functionalities/carrier-connection', () => ({
  CarrierConnectionViewer: () => <div>CarrierConnection</div>,
}))

jest.mock('../components/functionalities/connection-details', () => ({
  ConnectionDetailsViewer: () => <div>ConnectionDetails</div>,
}))

jest.mock('../components/functionalities/active-transaction-list', () => ({
  ActiveTransactionListViewer: () => <div>ActiveTransactionList</div>,
}))

jest.mock('../components/functionalities/terminate-transaction-list', () => ({
  TerminateTransactionListViewer: () => <div>TerminateTransactionList</div>,
}))

describe('resolveFunctionality', () => {
  it('deve retornar null quando currentView é null', () => {
    expect(resolveFunctionality(null)).toBeNull()
  })

  it('deve retornar o componente DraftSettings para a view DraftSettings', () => {
    const component = resolveFunctionality('DraftSettings')
    expect(component).not.toBeNull()
  })

  it('deve retornar o componente BoxNormalize para a view BoxNormalize', () => {
    const component = resolveFunctionality('BoxNormalize')
    expect(component).not.toBeNull()
  })

  it('deve retornar o componente NetAdaptStat para a view NetAdaptStat', () => {
    const component = resolveFunctionality('NetAdaptStat')
    expect(component).not.toBeNull()
  })

  it('deve retornar o componente ListDB para a view ListDB', () => {
    const component = resolveFunctionality('ListDB')
    expect(component).not.toBeNull()
  })

  it('deve retornar o componente CarrierData para a view CarrierData', () => {
    const component = resolveFunctionality('CarrierData')
    expect(component).not.toBeNull()
  })

  it('deve retornar o componente CarrierConnection para a view CarrierConnection', () => {
    const component = resolveFunctionality('CarrierConnection')
    expect(component).not.toBeNull()
  })

  it('deve retornar o componente ConnectionDetails para a view ConnectionDetails', () => {
    const component = resolveFunctionality('ConnectionDetails')
    expect(component).not.toBeNull()
  })

  it('deve retornar o componente ActiveTransactionList para a view ActiveTransactionList', () => {
    const component = resolveFunctionality('ActiveTransactionList')
    expect(component).not.toBeNull()
  })

  it('deve retornar o componente TerminateTransactionList para a view TerminateTransactionList', () => {
    const component = resolveFunctionality('TerminateTransactionList')
    expect(component).not.toBeNull()
  })

  it('deve retornar null para views sem componente mapeado', () => {
    expect(resolveFunctionality('Settings')).toBeNull()
    expect(resolveFunctionality('ResetApp')).toBeNull()
    expect(resolveFunctionality('Clone')).toBeNull()
    expect(resolveFunctionality('QuerySQL')).toBeNull()
    expect(resolveFunctionality('Shell')).toBeNull()
    expect(resolveFunctionality('ApplicationLogs')).toBeNull()
  })
})
