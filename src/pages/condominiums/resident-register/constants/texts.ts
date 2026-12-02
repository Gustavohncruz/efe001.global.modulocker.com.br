/**
 * Textos centralizados do cadastro público de moradores (desktop/mobile).
 * Manter todas as strings de UI aqui para facilitar revisão e futura tradução.
 */
export const RESIDENT_REGISTER_TEXTS = {
  // Formulário do destinatário (desktop e mobile).
  form: {
    titleNew: 'Novo destinatário',
    titleEdit: 'Editar destinatário',

    name: {
      label: 'Nome da pessoa',
      placeholder: 'Nome completo'
    },

    unit: {
      label: 'Unidade habitacional',
      // Ajuda exibida apenas no mobile.
      mobileHint:
        'Toque nos campos de lista para escolher e digite os campos de texto.',
      sheetTitle: (field: string) => `Escolha ${field}`,
      sheetPlaceholder: (field: string) => `Selecionar ${field}`
    },

    accessibility: {
      title: 'Acessibilidade',
      description: 'Recebe encomendas em boxes entre 0,40cm e 1,20cm de altura'
    },

    ifood: {
      title: 'Receber iFood',
      description:
        'Permite receber pedidos do iFood no Modulocker, informando a senha de entrega'
    },

    actions: {
      cancel: 'Cancelar',
      save: 'Salvar'
    }
  },

  // Bloco de opções de entrega acessível (mostrado quando PCD).
  accessibleDelivery: {
    question: 'Como entregar as encomendas?',
    preferential: {
      title: 'Preferencial',
      description: 'Usa o box acessível quando tiver livre'
    },
    exclusive: {
      title: 'Exclusivo',
      description: 'Recebe somente em box acessível'
    }
  },

  // Cabeçalho de contexto (WhatsApp + condomínio).
  summaryHeader: {
    whatsappLabel: 'WhatsApp',
    condominiumLabel: 'Condomínio'
  },

  // Inclusão de telefone (quando a conta de WhatsApp não é um número).
  phone: {
    addButton: 'Incluir telefone',
    title: 'Incluir telefone',
    label: 'Telefone',
    placeholder: '(99) 99999-9999',
    save: 'Salvar',
    cancel: 'Cancelar'
  },

  // Lista de destinatários.
  list: {
    heading: (count: number) =>
      `Destinatários · ${count} ${count === 1 ? 'pessoa' : 'pessoas'}`,
    addButton: 'Incluir',
    submitButton: 'Concluir cadastro',
    // Substitui o "Concluir cadastro" quando nada foi alterado na lista.
    backButton: 'Voltar',
    emptyDesktop:
      'Nenhum destinatário adicionado. Clique em “Incluir” para começar.',
    emptyMobile:
      'Nenhum destinatário adicionado. Toque em “Incluir” para começar.'
  },

  // Cartão de destinatário na listagem.
  recipientCard: {
    fallbackName: 'Sem nome',
    fallbackUnit: 'Unidade não informada',
    pcdTag: 'Acessibilidade',
    ifoodTag: 'iFood',
    deliveryPreferential: 'Preferencial',
    deliveryExclusive: 'Exclusivo'
  },

  // Modal de confirmação de exclusão de destinatário.
  deleteConfirm: {
    title: 'Excluir destinatário',
    message: (name: string) =>
      `Tem certeza que deseja excluir ${name}? Esta ação não pode ser desfeita.`,
    confirm: 'Excluir',
    cancel: 'Cancelar'
  },

  // Estado vazio do painel direito (desktop).
  emptyDetail: {
    title: 'Nenhum destinatário selecionado',
    description: 'Selecione um destinatário na lista ou inclua um novo.',
    button: 'Incluir destinatário',
    phoneTitle:
      'Notificações de entrega só serão enviadas após a inclusão de número de telefone'
  },

  // Tela inicial (mobile).
  home: {
    myRegister: 'Meu cadastro'
  },

  sessionActions: {
    exit: 'Sair'
  },

  // Estados da página de cadastro.
  page: {
    invalidToken: 'O convite fornecido é inválido ou expirou.'
  },

  // Toasts do envio do cadastro.
  feedback: {
    loading: 'Enviando cadastro...',
    success: 'Cadastro enviado com sucesso!'
  }
} as const
