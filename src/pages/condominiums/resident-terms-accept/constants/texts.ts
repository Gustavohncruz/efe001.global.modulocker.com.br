export const RESIDENT_TERMS_ACCEPT_TEXTS = {
  page: {
    context: (condo: string, phone: string) =>
      `Convite do ${condo} para o telefone ${phone}`
  },

  states: {
    networkError:
      'Não foi possível carregar o convite. Verifique sua conexão e tente de novo.',
    retry: 'Tentar de novo',
    notFound:
      'Este link de convite não existe. Confira se abriu o link completo enviado pelo WhatsApp.',
    expired:
      'Este convite venceu. Peça à administração do condomínio para renovar o acesso.',
    alreadyAnswered:
      'Este convite já foi respondido. Se precisar mudar algo, fale com a administração do condomínio.'
  },

  people: {
    heading: 'Confirmação',
    introBefore: 'A administração do ',
    introAfter: ' cadastrou as pessoas abaixo para o seu telefone.',
    handi: 'Acessibilidade',
    onlyAccessible: 'Só box acessível',
    ifood: 'Recebe iFood',
    confirm: 'Confirmar cadastro',
    reject: 'Recusar'
  },

  rejectConfirm: {
    title: 'Recusar o convite',
    text: 'Ninguém deste telefone será cadastrado. Recusar o convite?',
    confirm: 'Recusar',
    cancel: 'Voltar'
  },

  feedback: {
    accepting: 'Confirmando cadastro...',
    accepted: 'Cadastro confirmado! Você já pode receber encomendas.',
    acceptError: 'Não foi possível confirmar o cadastro.',
    rejecting: 'Registrando recusa...',
    rejected: 'Cadastro recusado.',
    rejectError: 'Não foi possível registrar a recusa.'
  },

  done: {
    acked:
      'Cadastro confirmado! Seus dados já foram enviados para o condomínio.',
    notAcked:
      'Cadastro recusado. Nenhum morador foi cadastrado — fale com a administração se isso foi um engano.'
  }
} as const
