import { render, screen } from '@testing-library/react'
import { appThemeWrapper } from '@/theme'
import { LegacyDeliveryTargetState } from '../../types'
import { ConfirmMigrationModal } from '../components'

describe('ConfirmMigrationModal', () => {
  it('mostra os blocos do resumo e a contagem de moradores', () => {
    render(
      appThemeWrapper(
        <ConfirmMigrationModal
          open
          summary={{
            imports: [
              {
                legacyId: 184213,
                targetState: LegacyDeliveryTargetState.waitingPickup
              }
            ],
            newQr: [184213],
            discards: [99],
            notifyRecipients: 3
          }}
          onClose={jest.fn()}
          onConfirm={jest.fn()}
        />
      )
    )

    expect(screen.getByText('184213 → Aguardando retirada')).toBeTruthy()
    expect(screen.getByText('99')).toBeTruthy()
    expect(screen.getByText('3')).toBeTruthy()
    expect(screen.getByText(/Receberão QR novo/)).toBeTruthy()
  })
})
