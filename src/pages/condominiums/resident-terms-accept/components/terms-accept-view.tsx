import { useState, type FC } from 'react'
import { IconAlertTriangle, IconUsers } from '@tabler/icons-react'
import { Modal, SectionTitle } from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import { formatPhone } from '@/utils'
import type { IPreEnrollTermsInfo } from '../../types'
import { RESIDENT_TERMS_ACCEPT_TEXTS as T } from '../constants/texts'
import { ActionBar } from './action-bar'
import { ResidentSummaryCard } from './resident-summary-card'

interface TermsAcceptViewProps {
  info: IPreEnrollTermsInfo
  loading: boolean
  onAnswer: (accepted: boolean) => void
}

const FOCUS_RING =
  'focus-visible:ring-2 focus-visible:ring-[#FF6500] focus-visible:ring-offset-2'

const TermsAcceptView: FC<TermsAcceptViewProps> = ({
  info,
  loading,
  onAnswer
}) => {
  const { theme } = useTheme()
  const [rejectOpen, setRejectOpen] = useState(false)

  const handleReject = () => {
    setRejectOpen(false)
    onAnswer(false)
  }

  return (
    <>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6">
        <p className="text-sm" style={{ color: theme.text.opacity }}>
          {T.page.context(
            info.condoName ?? '-',
            formatPhone(info.phone ?? '') || '-'
          )}
        </p>

        <section className="flex flex-col gap-3">
          <SectionTitle
            title={T.people.heading}
            icon={<IconUsers size={20} />}
          />
          <p className="text-base" style={{ color: theme.text.primary }}>
            {T.people.introBefore}
            <span className="font-semibold">{info.condoName}</span>
            {T.people.introAfter}
          </p>
        </section>

        <div className="flex flex-col gap-3">
          {info.residents?.map((resident, index) => (
            <ResidentSummaryCard
              key={`${resident.name}-${index}`}
              resident={resident}
              unitKinds={info.unitKinds}
            />
          ))}
        </div>
      </main>

      <ActionBar>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button
            label={T.people.confirm}
            variant="primary"
            size="lg"
            fullWidth
            className={`min-w-0 sm:order-2 ${FOCUS_RING}`}
            disabled={loading}
            onClick={() => onAnswer(true)}
          />
          <Button
            label={T.people.reject}
            variant="outline"
            size="lg"
            fullWidth
            className={`min-w-0 ${FOCUS_RING}`}
            disabled={loading}
            onClick={() => setRejectOpen(true)}
          />
        </div>
      </ActionBar>

      <Modal
        open={rejectOpen}
        title={T.rejectConfirm.title}
        text={T.rejectConfirm.text}
        Icon={<IconAlertTriangle size={20} />}
        confirmText={T.rejectConfirm.confirm}
        closeText={T.rejectConfirm.cancel}
        loading={loading}
        onClose={() => setRejectOpen(false)}
        onConfirm={handleReject}
      />
    </>
  )
}

export { TermsAcceptView }
