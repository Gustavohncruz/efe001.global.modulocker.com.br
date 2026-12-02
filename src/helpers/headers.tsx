import {
  IconAlertTriangle,
  IconAppWindow,
  IconArchive,
  IconArrowsExchange,
  IconServer2,
  IconBell,
  IconBlocks,
  IconBolt,
  IconBox,
  IconBrandPnpm,
  IconBrandWhatsapp,
  IconBriefcase,
  IconBroadcast,
  IconBuildingCommunity,
  IconCloudUp,
  IconBuildingWarehouse,
  IconBuildingSkyscraper,
  IconChargingPile,
  IconCloudNetwork,
  IconCloudUpload,
  IconCpu,
  IconCreditCard,
  IconDeviceDesktop,
  IconDeviceDesktopAnalytics,
  IconDeviceGamepad3,
  IconDeviceTvOld,
  IconError404,
  IconFileCheck,
  IconFileSpreadsheet,
  IconFileText,
  IconHeadset,
  IconHttpGet,
  IconLayoutDashboard,
  IconLayoutDashboardFilled,
  IconLayoutGrid,
  IconCube,
  IconLogs,
  IconLuggage,
  IconMailShare,
  IconMailbox,
  IconNetwork,
  IconMapPin,
  IconMovie,
  IconPackages,
  IconPigMoney,
  IconReceipt,
  IconReportMoney,
  IconRouter,
  IconScan,
  IconBug,
  IconScreenShare,
  IconSettings,
  IconShieldLock,
  IconTimelineEventText,
  IconTools,
  IconUserDollar,
  IconUserPlus,
  IconUserScan,
  IconPuzzle,
  IconUsers,
  IconUsersGroup,
  IconServerCog,
  IconWebhook,
  IconSettingsCog
} from '@tabler/icons-react'
import type { ContentHeader } from '@/types/common'

export const commonHeaders = {
  condominiums: {
    agents: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconHeadset size={26} />,
      title: 'Agentes'
    },
    commands: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconDeviceGamepad3 size={26} />,
      title: 'Comandos'
    },
    condominiums: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconBuildingCommunity size={26} />,
      title: 'Condomínios'
    },
    controlPanel: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconSettings size={26} />,
      title: 'Painel de Controle'
    },
    dashboard: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconLayoutDashboardFilled size={26} />,
      title: 'Estatísticas de Encomendas'
    },
    events: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconTimelineEventText size={26} />,
      title: 'Eventos'
    },
    importPipeline: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconCloudUp size={26} />,
      title: 'Importações de Condomínio'
    },
    invites: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconUserPlus size={26} />,
      title: 'Convites'
    },
    modulockers: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconCube size={26} />,
      title: 'Modulockers'
    },
    draftSettings: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconSettingsCog size={26} />,
      title: 'Templates de Configuração'
    },
    ocrAnalysis: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconScan size={26} />,
      title: 'Análise OCR'
    },
    crashAnalysis: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconBug size={26} />,
      title: 'Análise de Crash'
    },
    residentImports: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconFileSpreadsheet size={26} />,
      title: 'Importações de Destinatários'
    },
    residents: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconUsersGroup size={26} />,
      title: 'Destinatários'
    },
    transactions: {
      breadcrumbs: ['Condomínios'],
      Icon: <IconMailbox size={26} />,
      title: 'Encomendas'
    }
  },

  dashboard: {
    events: {
      breadcrumbs: ['Dashboards'],
      Icon: <IconLayoutDashboard size={26} />,
      title: 'Eventos'
    },
    instability: {
      breadcrumbs: ['Dashboards'],
      Icon: <IconLayoutDashboard size={26} />,
      title: 'Eventos de Oscilação'
    },
    parkEvo: {
      breadcrumbs: ['Dashboards'],
      Icon: <IconLayoutDashboard size={26} />,
      title: 'Parque Evo'
    },
    parkGeneral: {
      breadcrumbs: ['Dashboards'],
      Icon: <IconLayoutDashboard size={26} />,
      title: 'Parque Geral'
    },
    parkSelfStorage: {
      breadcrumbs: ['Dashboards'],
      Icon: <IconLayoutDashboard size={26} />,
      title: 'Guarda-Volumes'
    },
    platformHealth: {
      breadcrumbs: ['Dashboards'],
      Icon: <IconLayoutDashboard size={26} />,
      title: 'Saúde da Plataforma'
    },
    parkHealth: {
      Icon: <IconLayoutDashboard size={26} />,
      title: 'Situação do Parque'
    },
    sites: {
      breadcrumbs: ['Dashboards'],
      Icon: <IconBuildingCommunity size={26} />,
      title: 'Instalações'
    }
  },

  errors: {
    permission: {
      Icon: <IconShieldLock size={26} />,
      title: 'Permissão'
    },
    notFound: {
      Icon: <IconError404 size={26} />,
      title: 'Página não encontrada'
    }
  },

  financial: {
    contractOwner: {
      breadcrumbs: ['Gestão Financeira'],
      Icon: <IconBriefcase size={26} />,
      title: 'Locatárias'
    },
    contracts: {
      breadcrumbs: ['Gestão Financeira'],
      Icon: <IconFileText size={26} />,
      title: 'Locações'
    },
    invoicePayer: {
      breadcrumbs: ['Gestão Financeira'],
      Icon: <IconUserDollar size={26} />,
      title: 'Responsáveis Financeiros'
    },
    pendingLeases: {
      breadcrumbs: ['Gestão Financeira'],
      Icon: <IconAlertTriangle size={26} />,
      title: 'Pendências'
    }
  },

  legacy: {
    brokerConnection: {
      breadcrumbs: ['Legado'],
      Icon: <IconCloudNetwork size={26} />,
      title: 'Conexão com Broker'
    },
    commandCenter: {
      breadcrumbs: ['Legado'],
      Icon: <IconDeviceGamepad3 size={26} />,
      title: 'Central de Comandos'
    },
    dashboard: {
      breadcrumbs: ['Legado'],
      Icon: <IconLayoutDashboard size={26} />,
      title: 'Dashboard'
    },
    controlPanel: {
      breadcrumbs: ['Legado'],
      Icon: <IconSettings size={26} />,
      title: 'Painel de Controle'
    },
    events: {
      breadcrumbs: ['Legado'],
      Icon: <IconLogs size={26} />,
      title: 'Eventos'
    },
    maintenance: {
      breadcrumbs: ['Legado'],
      Icon: <IconBuildingWarehouse size={26} />,
      title: 'Manutenção Cadastral'
    },
    modulocker: {
      breadcrumbs: ['Legado'],
      Icon: <IconBox size={26} />,
      title: 'Modulocker'
    },
    residents: {
      breadcrumbs: ['Legado'],
      Icon: <IconUsers size={26} />,
      title: 'Moradores'
    },
    transactions: {
      breadcrumbs: ['Legado'],
      Icon: <IconMailbox size={26} />,
      title: 'Entregas'
    }
  },

  logs: {
    audit: {
      breadcrumbs: ['Logs'],
      Icon: <IconFileCheck size={26} />,
      title: 'Auditoria'
    },
    http: {
      breadcrumbs: ['Logs'],
      Icon: <IconScan size={26} />,
      title: 'Logs HTTP'
    },
    modulocker: {
      breadcrumbs: ['Logs'],
      Icon: <IconDeviceDesktopAnalytics size={26} />,
      title: 'Logs Modulocker'
    }
  },

  environment: {
    serviceSettings: {
      breadcrumbs: ['Ambiente'],
      Icon: <IconServerCog size={26} />,
      title: 'Parâmetros Serviços'
    },
    notifications: {
      breadcrumbs: ['Ambiente'],
      Icon: <IconBell size={26} />,
      title: 'Notificações'
    },
    uhura: {
      breadcrumbs: ['Ambiente'],
      Icon: <IconArrowsExchange size={26} />,
      title: 'Uhura'
    },
    delphi: {
      breadcrumbs: ['Ambiente'],
      Icon: <IconServer2 size={26} />,
      title: 'Delphi'
    },
    hooks: {
      breadcrumbs: ['Ambiente'],
      Icon: <IconWebhook size={26} />,
      title: 'Hooks'
    }
  },

  notifications: {
    inbox: {
      Icon: <IconBell size={26} />,
      title: 'Notificações'
    }
  },

  manufacturing: {
    batch: {
      breadcrumbs: ['Fabricação'],
      Icon: <IconPackages size={26} />,
      title: 'Lotes de Fabricação'
    },
    batchUpdate: {
      breadcrumbs: ['Fabricação'],
      Icon: <IconBroadcast size={26} />,
      title: 'Atualização em Lote'
    },
    devices: {
      breadcrumbs: ['Fabricação'],
      Icon: <IconCpu size={26} />,
      title: 'Dispositivos Fabricados'
    },
    firmwares: {
      breadcrumbs: ['Fabricação'],
      Icon: <IconArchive size={26} />,
      title: 'Firmwares & APKs'
    },
    tools: {
      breadcrumbs: ['Fabricação'],
      Icon: <IconTools size={26} />,
      title: 'Ferramentas'
    }
  },

  emulators: {
    modulockerEvo: {
      breadcrumbs: ['Emuladores'],
      Icon: <IconDeviceDesktop size={26} />,
      title: 'Modulocker EVO'
    },
    modulockerCondo: {
      breadcrumbs: ['Emuladores'],
      Icon: <IconDeviceDesktop size={26} />,
      title: 'Modulocker Condo'
    },
    modulockerGuardaVolumes: {
      breadcrumbs: ['Emuladores'],
      Icon: <IconDeviceDesktop size={26} />,
      title: 'Modulocker Guarda-Volumes'
    },
    modulockerSelfStorage: {
      breadcrumbs: ['Emuladores'],
      Icon: <IconDeviceDesktop size={26} />,
      title: 'Modulocker Self Storage'
    }
  },
  networkDevices: {
    modems: {
      breadcrumbs: ['Dispositivos de Rede'],
      Icon: <IconRouter size={26} />,
      title: 'Modems'
    },
    sites: {
      breadcrumbs: ['Dispositivos de Rede'],
      Icon: <IconMapPin size={26} />,
      title: 'Locais de Instalação'
    },
    assets: {
      breadcrumbs: ['Dispositivos de Rede'],
      Icon: <IconNetwork size={26} />,
      title: 'Equipamentos de Rede'
    }
  },
  mlsw: {
    argus: {
      breadcrumbs: ['Guarda Volumes Offline'],
      Icon: <IconScreenShare size={26} />,
      title: 'Espelhamento de Tela'
    },
    controlPanel: {
      breadcrumbs: ['Guarda Volumes Offline'],
      Icon: <IconSettings size={26} />,
      title: 'Painel de Controle'
    },
    modulockers: {
      breadcrumbs: ['Guarda Volumes Offline'],
      Icon: <IconBuildingWarehouse size={26} />,
      title: 'Modulockers SW'
    },
    rents: {
      breadcrumbs: ['Guarda Volumes Offline'],
      Icon: <IconReceipt size={26} />,
      title: 'Reservas'
    },
    systemEvents: {
      breadcrumbs: ['Guarda Volumes Offline'],
      Icon: <IconTimelineEventText size={26} />,
      title: 'Eventos do Sistema'
    },
    templates: {
      breadcrumbs: ['Guarda Volumes Offline'],
      Icon: <IconBrandPnpm size={26} />,
      title: 'Templates'
    },
    venues: {
      breadcrumbs: ['Guarda Volumes Offline'],
      Icon: <IconMapPin size={26} />,
      title: 'Locais de Instalação'
    }
  },

  migrations: {
    platform: {
      breadcrumbs: ['Migrações'],
      Icon: <IconArrowsExchange size={26} />,
      title: 'Migrações de Plataforma'
    },
    deliveries: {
      breadcrumbs: ['Migrações'],
      Icon: <IconArrowsExchange size={26} />,
      title: 'Migração de Encomendas'
    }
  },

  profiles: {
    endpoints: {
      breadcrumbs: ['Perfis'],
      Icon: <IconHttpGet size={26} />,
      title: 'Endpoints'
    },
    pages: {
      breadcrumbs: ['Perfis'],
      Icon: <IconAppWindow size={26} />,
      title: 'Página'
    },
    profiles: {
      breadcrumbs: ['Perfis'],
      Icon: <IconUserScan size={26} />,
      title: 'Profiles'
    },
    resources: {
      breadcrumbs: ['Perfis'],
      Icon: <IconPuzzle size={26} />,
      title: 'Resources'
    }
  },

  selfStorage: {
    admins: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconUsersGroup size={26} />,
      title: 'Administradores'
    },
    billing: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconPigMoney size={26} />,
      title: 'Faturamento'
    },
    controlPanel: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconSettings size={26} />,
      title: 'Painel de Controle'
    },
    locals: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconMapPin size={26} />,
      title: 'Locais'
    },
    locations: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconReceipt size={26} />,
      title: 'Locações'
    },
    modulockers: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconBlocks size={26} />,
      title: 'Modulockers'
    },
    operations: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconReportMoney size={26} />,
      title: 'Operações'
    },
    owners: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconBuildingSkyscraper size={26} />,
      title: 'Empresas'
    },
    payments: {
      breadcrumbs: ['Guarda Volumes'],
      Icon: <IconCreditCard size={26} />,
      title: 'Pagamentos'
    }
  },

  selfStorageOff: {
    events: {
      breadcrumbs: ['Guarda-Volumes Off'],
      Icon: <IconLuggage size={26} />,
      title: 'Eventos'
    },
    modulockers: {
      breadcrumbs: ['Guarda-Volumes Off'],
      Icon: <IconLayoutGrid size={26} />,
      title: 'Modulockers'
    }
  },

  support: {
    legacy: {
      breadcrumbs: ['Atendimento'],
      Icon: <IconHeadset size={26} />,
      title: 'Modulocker Legado'
    },
    selfStorage: {
      breadcrumbs: ['Atendimento'],
      Icon: <IconHeadset size={26} />,
      title: 'Guarda Volumes'
    }
  },

  template: {
    modules: {
      breadcrumbs: ['Template'],
      Icon: <IconTools size={26} />,
      title: 'Módulos'
    },
    set: {
      breadcrumbs: ['Template'],
      Icon: <IconBrandPnpm size={26} />,
      title: 'Sets'
    }
  },

  voltstation: {
    campaign: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconDeviceTvOld size={26} />,
      title: 'Gestão de Campanhas'
    },
    controlPanel: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconSettings size={26} />,
      title: 'Painel de Controle'
    },
    devices: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconChargingPile size={26} />,
      title: 'Dispositivos'
    },
    events: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconBolt size={26} />,
      title: 'Eventos'
    },
    files: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconMovie size={26} />,
      title: 'Arquivos'
    },
    invites: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconMailShare size={26} />,
      title: 'Gestão de Convites'
    },
    owners: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconUsers size={26} />,
      title: 'Administradores'
    },
    remoteApk: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconCloudUpload size={26} />,
      title: 'Atualização Remota'
    },
    transferDevices: {
      breadcrumbs: ['Voltstation'],
      Icon: <IconArrowsExchange size={26} />,
      title: 'Transferir Dispositivos'
    }
  },

  whatsapp: {
    messages: {
      breadcrumbs: ['WhatsApp'],
      Icon: <IconBrandWhatsapp size={26} />,
      title: 'Mensagens'
    }
  }
} satisfies Record<string, Record<string, ContentHeader>>

type ChildHeaderOptions = {
  title: string
  goBack?: string
  Icon?: ContentHeader['Icon']
  crumb?: string
  extraCrumbs?: string[]
}

export const childHeader = (
  feature: ContentHeader,
  { title, goBack, Icon, crumb, extraCrumbs = [] }: ChildHeaderOptions
): ContentHeader => ({
  breadcrumbs: [
    ...(feature.breadcrumbs ?? []),
    crumb ?? feature.title,
    ...extraCrumbs
  ],
  Icon: Icon ?? feature.Icon,
  title,
  goBack
})
