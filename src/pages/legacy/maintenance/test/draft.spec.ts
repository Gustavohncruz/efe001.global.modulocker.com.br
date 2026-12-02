import {
  addressPatch,
  boxChanges,
  cloneDraft,
  complementOperations,
  deliveryPatch,
  isDirty,
  modulockerPatch,
  ownerPatch,
  toDraft
} from '@/services/legacy/maintenance-draft'
import { modulocker } from './fixtures'

describe('rascunho da manutenção cadastral', () => {
  const base = toDraft(modulocker)

  it('sem alteração não há o que salvar', () => {
    expect(isDirty(base, toDraft(modulocker))).toBe(false)
  })

  it('CNPJ e CEP com máscara não contam como alteração', () => {
    const next = cloneDraft(base)
    next.owner.cnpj = '12.345.678/0001-90'
    next.address.zipCode = '01310-100'

    expect(isDirty(base, next)).toBe(false)
  })

  it('o null do banco vira desligado, e o acessível é o bloqueio invertido', () => {
    expect(
      toDraft({
        ...modulocker,
        automaticApprove: null as unknown as boolean,
        blockHandicap: true,
        deliverySettings: { ...modulocker.deliverySettings, viewQrCode: null }
      }).modulocker
    ).toMatchObject({ automaticApprove: false, allowHandicap: false })
  })

  it('o owner manda só o campo alterado, e o CNPJ só com dígitos', () => {
    const next = cloneDraft(base)
    next.owner.cnpj = '11.222.333/0001-81'

    expect(ownerPatch(base, next)).toEqual({ cnpj: '11222333000181' })
  })

  it('o endereço converte a cidade para número e o CEP para dígitos', () => {
    const next = cloneDraft(base)
    next.address.cityId = '7'
    next.address.zipCode = '04538-133'

    expect(addressPatch(base, next)).toEqual({ cityId: 7, zipCode: '04538133' })
  })

  it('o modulocker converte combos e flags, e o integrador vazio vira null', () => {
    const next = cloneDraft(base)
    next.modulocker.integratorId = ''
    next.modulocker.statusId = '3'
    next.modulocker.automaticApprove = false
    next.modulocker.allowHandicap = false
    next.modulocker.protobufferId = '1'

    expect(modulockerPatch(base, next)).toEqual({
      integratorId: null,
      statusId: 3,
      automaticApprove: false,
      blockHandicap: true,
      protobufferId: 1
    })
  })

  it('os combos de entrega vão como número, e o QR Code como booleano', () => {
    const next = cloneDraft(base)
    next.delivery.regularDeliveryMode = '1'
    next.delivery.viewQrCode = false

    expect(deliveryPatch(base, next)).toEqual({
      regularDeliveryMode: 1,
      viewQrCode: false
    })
  })

  it('complementos: exclusão, inclusão no fim e a ordem nova', () => {
    const next = cloneDraft(base)
    next.complements.splice(0, 1)
    next.complements.push({ typeId: 5, name: 'CASA', originalId: null })

    expect(complementOperations(base, next)).toEqual({
      removed: [1],
      added: [{ typeId: 5, name: 'CASA', originalId: null }],
      order: null
    })

    const moved = cloneDraft(base)
    moved.complements.reverse()

    expect(complementOperations(base, moved).order).toEqual([2, 1])
  })

  it('porta: só o parâmetro que mudou', () => {
    const next = cloneDraft(base)
    next.boxes[0].parameterId = '8'

    expect(boxChanges(base, next)).toEqual([{ tag: 1, parameterId: 8 }])
  })

  it('o rascunho não carrega armários: descrição e bridge são só leitura', () => {
    expect(base).not.toHaveProperty('modules')
  })

  it('número apagado não vira chave vazia no corpo', () => {
    const next = cloneDraft(base)
    next.modulocker.cahtaValidityMinutes = ''

    expect(modulockerPatch(base, next)).toBeNull()

    next.modulocker.statusId = '3'

    expect(modulockerPatch(base, next)).toEqual({ statusId: 3 })
  })
})
