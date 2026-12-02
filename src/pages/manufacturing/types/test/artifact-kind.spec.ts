import {
  ARTIFACT_DEVICE_TYPE_ORDER,
  ArtifactDeviceType,
  ArtifactKind,
  CAMPAIGN_DEVICE_TYPE_ORDER,
  artifactDeviceTypeLabel,
  artifactKindLabel,
  isCampaignArtifactKind
} from '..'

describe('artefato do tipo ferramenta', () => {
  it('tem rótulo de kind e de tipo', () => {
    expect(artifactKindLabel(ArtifactKind.TOOL)).toBe('Ferramenta')
    expect(
      artifactDeviceTypeLabel(ArtifactDeviceType.ML_CONDO_EVO_EMULATOR)
    ).toBe('Emulador Modulocker Cond EVO')
    expect(
      artifactDeviceTypeLabel(ArtifactDeviceType.ML_CONDO_LEGACY_EMULATOR)
    ).toBe('Emulador Modulocker Condo')
    expect(artifactDeviceTypeLabel(ArtifactDeviceType.MLGVSW_EMULATOR)).toBe(
      'Emulador Modulocker Guarda-Volumes'
    )
    expect(
      artifactDeviceTypeLabel(ArtifactDeviceType.ML_SELF_STORAGE_EMULATOR)
    ).toBe('Emulador Modulocker Self Storage')
  })

  it('fica fora da campanha', () => {
    expect(isCampaignArtifactKind(ArtifactKind.TOOL)).toBe(false)
    expect(isCampaignArtifactKind(ArtifactKind.APK)).toBe(true)
    expect(isCampaignArtifactKind(ArtifactKind.FIRMWARE)).toBe(true)
    expect(CAMPAIGN_DEVICE_TYPE_ORDER).not.toContain(
      ArtifactDeviceType.ML_CONDO_EVO_EMULATOR
    )
    expect(CAMPAIGN_DEVICE_TYPE_ORDER).not.toContain(
      ArtifactDeviceType.ML_CONDO_LEGACY_EMULATOR
    )
    expect(CAMPAIGN_DEVICE_TYPE_ORDER).not.toContain(
      ArtifactDeviceType.MLGVSW_EMULATOR
    )
    expect(CAMPAIGN_DEVICE_TYPE_ORDER).not.toContain(
      ArtifactDeviceType.ML_SELF_STORAGE_EMULATOR
    )
  })

  it('aparece na listagem de artefatos, depois dos tipos de campanha', () => {
    expect(ARTIFACT_DEVICE_TYPE_ORDER).toEqual([
      ...CAMPAIGN_DEVICE_TYPE_ORDER,
      ArtifactDeviceType.ML_CONDO_EVO_EMULATOR,
      ArtifactDeviceType.ML_CONDO_LEGACY_EMULATOR,
      ArtifactDeviceType.MLGVSW_EMULATOR,
      ArtifactDeviceType.ML_SELF_STORAGE_EMULATOR
    ])
  })
})
