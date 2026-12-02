/* eslint-disable @typescript-eslint/no-explicit-any */

import { renderHook } from '@testing-library/react'
import { useServicesCampaignTargets } from '../services'
import { ArtifactDeviceType } from '../../types'

// Os quatro inventários são endpoints distintos e sem nada em comum; aqui só
// interessa qual deles a escolha por tipo faz chegar na tela.
jest.mock('@/services/manufacturing', () => ({
  useGetArtifactsService: jest.fn(() => ({})),
  useGetCampaignByIdService: jest.fn(() => ({})),
  useGetCampaignsService: jest.fn(() => ({})),
  useGetCampaignDeviceOptionsService: jest.fn(() => ({
    data: { data: [{ serialNumber: 'EVO-1', description: 'evo' }] }
  })),
  useGetMlswDeviceOptionsService: jest.fn(() => ({
    data: { data: [{ serialNumber: 'MLSW-1', description: 'gv' }] }
  })),
  usePostCampaignCreateService: jest.fn(() => ({})),
  usePostTargetRetriggerService: jest.fn(() => ({}))
}))

jest.mock('@/services/legacy', () => ({
  useGetLegacyModulocker: jest.fn(() => ({
    data: { data: [{ serialNumber: 'LEG-1', description: 'legado' }] }
  }))
}))

const mockGetSelfStorageDevices = jest.fn()

jest.mock('@/services/self-storage', () => ({
  useGetGvModulockersList: jest.fn(() => ({
    data: { data: [{ serialNumber: 'SS-1', description: 'self-storage' }] },
    mutate: mockGetSelfStorageDevices,
    isLoading: false
  }))
}))

jest.mock('@/pages/network-devices/modems/services', () => ({
  useServicesAllModems: jest.fn(() => ({
    modems: [
      { serialNumber: 'MD4000SX-000001', description: 'Loja Centro', ssid: 'Modulocker_1' }
    ],
    loadingModems: false
  }))
}))

const seriais = (type: string) =>
  renderHook(() => useServicesCampaignTargets(type)).result.current.targetsData.map(
    (target: any) => target.serialNumber
  )

describe('useServicesCampaignTargets', () => {

  it('oferece os modens quando o artefato é do modem', () => {
    // O defeito que isto cobre: sem o ramo do modem, este caso caía no padrão e
    // devolvia 'EVO-1' — seriais de Modulocker numa campanha de modem.
    expect(seriais(ArtifactDeviceType.MODEM_MD4000SX)).toEqual(['MD4000SX-000001'])
  })

  it('oferece os modulockers do self-storage, buscados só para esse tipo', () => {
    mockGetSelfStorageDevices.mockClear()
    expect(seriais(ArtifactDeviceType.CONTROLLER)).toEqual(['EVO-1'])
    expect(mockGetSelfStorageDevices).not.toHaveBeenCalled()

    expect(seriais(ArtifactDeviceType.ML_SELF_STORAGE)).toEqual(['SS-1'])
    expect(mockGetSelfStorageDevices).toHaveBeenCalledTimes(1)
  })

  it('não muda os três parques que já existiam', () => {
    expect(seriais(ArtifactDeviceType.ML_CONDO_LEGACY)).toEqual(['LEG-1'])
    expect(seriais(ArtifactDeviceType.MLGVSW)).toEqual(['MLSW-1'])
    expect(seriais(ArtifactDeviceType.CONTROLLER)).toEqual(['EVO-1'])
  })

  it('descreve o modem pelo nome de operação, com o SSID embaixo', () => {
    const { result } = renderHook(() =>
      useServicesCampaignTargets(ArtifactDeviceType.MODEM_MD4000SX)
    )

    expect(result.current.targetsData[0]).toMatchObject({
      serialNumber: 'MD4000SX-000001',
      label: 'LOJA CENTRO',
      description: 'MODULOCKER_1'
    })
  })
})
