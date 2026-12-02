export const RESIDENT_ENROLLS_TEXTS = {
  list: {
    add: '+ Adicionar',
    empty: 'Nenhuma adição de moradores neste condomínio.',
    residents: (count: number) =>
      count === 1 ? '1 morador' : `${count} moradores`
  },

  timeline: {
    waiting: 'Aguardando resposta',
    acked: 'Aceito em',
    notAcked: 'Recusado em',
    propagation: 'Propagação',
    propagated: 'Propagado'
  },

  sync: {
    pending: 'Aguardando',
    sent: 'Enviado',
    failed: 'Falhou',
    exhausted: 'Esgotado',
    beforeAck: 'A propagação começa depois que o morador aceita os termos.',
    noModulockers: 'Este condomínio ainda não tem modulocker cadastrado.'
  },

  form: {
    title: 'Adicionar Destinatários',
    phone: 'Telefone',
    residents: 'Moradores',
    name: 'Nome',
    addResident: '+ Adicionar morador',
    removeResident: 'Remover morador',
    handi: 'Acessibilidade',
    handiHint: 'Recebe encomendas em boxes entre 0,40cm e 1,20cm de altura',
    onlyAccessible: 'Só box acessível',
    onlyAccessibleHint: 'Recebe apenas em boxes acessíveis',
    ifood: 'Receber iFood',
    ifoodHint:
      'Permite receber pedidos do iFood no Modulocker, informando a senha de entrega',
    noKinds:
      'Este condomínio não tem níveis de unidade cadastrados. Cadastre os complementos antes de adicionar moradores.',
    submit: 'Enviar convite'
  },

  detail: {
    title: 'Acompanhamento',
    summary: 'Resumo',
    propagation: 'Propagação',
    resident: 'Morador',
    resync: 'Reenviar',
    phone: 'Telefone',
    condo: 'Condomínio',
    device: 'Modulocker',
    serialNumber: 'Número de Série',
    status: 'Status',
    startedAt: 'Enviado em',
    ackedAt: 'Respondido em',
    notFound: 'Convite não encontrado',
    loadError: 'Não foi possível carregar o acompanhamento',
    retry: 'Tentar de novo'
  },

  feedback: {
    saving: 'Enviando convite...',
    saved: 'Convite enviado ao morador!',
    saveError: 'Falha ao enviar o convite.',
    resyncing: 'Reenviando...',
    resynced: 'Propagação reenfileirada.',
    resyncError: 'Falha ao reenviar.'
  }
} as const
