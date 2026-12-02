import type {
  ILegacyMaintenanceListItem,
  ILegacyMaintenanceModulocker,
  ILegacyMaintenanceTemplate
} from '../../types'

export const listItem: ILegacyMaintenanceListItem = {
  id: '13f8c9ae-0000-0000-0000-000000000001',
  legacyId: 1139,
  description: 'ISLA LAGO DOS PATOS',
  serialNumber: '0D516A01040001',
  model: 'ML',
  status: { id: 1, name: 'ATIVO' },
  condoId: null,
  condoDescription: 'CONDOMINIO ISLA',
  site: 'ILP-260101',
  address: {
    street: 'RUA DAS FLORES',
    number: '10',
    complement: null,
    district: 'CENTRO',
    zipCode: '01310100',
    city: 'SAO PAULO',
    uf: 'SP'
  },
  integrator: null,
  userGroup: 'ISLA LAGO DOS PATOS',
  activeUsers: 42,
  protobuffer: { id: 1, name: 'PROTOBUFFER' },
  managementNodejs: true
}

export const modulocker: ILegacyMaintenanceModulocker = {
  id: listItem.id,
  legacyId: 1139,
  serialNumber: '0D516A01040001',
  label: 'ML-1139',
  description: 'ISLA LAGO DOS PATOS',
  notes: '',
  ip: '10.0.0.5',
  status: { id: 1, name: 'ATIVO' },
  installedAt: '2026-01-02T10:00:00.000Z',
  activatedAt: null,
  uninstalledAt: null,
  automaticApprove: true,
  cahtaValidityMinutes: 1440,
  partner: { id: 1, name: 'MODULOCKER' },
  modality: null,
  contractType: null,
  conciergeType: null,
  model: null,
  blockHandicap: false,
  protobuffer: { id: 0, name: 'JSON' },
  broker: false,
  tabletVersion: null,
  latitude: null,
  longitude: null,
  deliverySettings: {
    deliverer: { value: 0, name: 'NORMAIS' },
    sirenMode: { value: 1, name: 'CONTINUO' },
    regularDeliveryMode: { value: 0, name: 'NOME' },
    viewQrCode: true
  },
  condo: {
    id: null,
    legacyId: 527,
    site: 'ILP-260101',
    description: 'ISLA LAGO DOS PATOS',
    integrator: { id: 2, uuid: null, name: 'GV' }
  },
  owner: {
    legacyId: 10,
    razaoSocial: 'ISLA LAGO DOS PATOS',
    cnpj: '12345678000190'
  },
  address: {
    legacyId: 20,
    street: 'RUA DAS FLORES',
    number: '10',
    complement: null,
    district: 'CENTRO',
    zipCode: '01310100',
    city: { id: 1, name: 'SAO PAULO', uf: 'SP' }
  },
  complementTypes: [
    { id: 2, uuid: null, name: 'APARTAMENTO', order: 2 },
    { id: 1, uuid: null, name: 'TORRE', order: 1 }
  ],
  userGroup: null,
  modules: [
    {
      legacyId: 31,
      order: 1,
      description: 'ARMARIO 1',
      notes: null,
      serialNumber: '1',
      bridgeAddr: '1',
      template: { id: 71, name: 'MODELO 3 PORTAS' },
      logicalUnit: null,
      boxes: [
        {
          legacyId: 7201,
          tag: 1,
          number: 1,
          row: 1,
          column: 1,
          situation: 0,
          parameter: { id: 1, name: 'NORMAL' },
          handicap: false,
          reserved: false,
          thermal: false,
          size: { id: 71, name: 'P', height: 10, width: 40, depth: 50 }
        },
        {
          legacyId: 7203,
          tag: 255,
          number: 2,
          row: 2,
          column: 1,
          situation: 0,
          parameter: { id: 1, name: 'NORMAL' },
          handicap: false,
          reserved: false,
          thermal: false,
          size: { id: 75, name: 'C', height: 30, width: 40, depth: 50 }
        }
      ]
    }
  ]
}

export const templates: ILegacyMaintenanceTemplate[] = [
  {
    id: 71,
    name: 'MODELO 3 PORTAS',
    sku: null,
    boxes: [
      {
        id: 7101,
        order: 1,
        row: 1,
        column: 1,
        channel: 0,
        slotStart: 1,
        slotEnd: 2,
        size: { id: 71, name: 'P' }
      },
      {
        id: 7102,
        order: 255,
        row: 2,
        column: 1,
        channel: 255,
        slotStart: 3,
        slotEnd: 5,
        size: { id: 75, name: 'C' }
      },
      {
        id: 7103,
        order: 2,
        row: 1,
        column: 2,
        channel: 1,
        slotStart: 1,
        slotEnd: 3,
        size: { id: 72, name: 'M' }
      }
    ]
  }
]
