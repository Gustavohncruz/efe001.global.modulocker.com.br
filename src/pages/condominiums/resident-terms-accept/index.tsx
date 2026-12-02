import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconCircleCheck,
  IconCircleX,
  IconClockX,
  IconLinkOff,
  IconMessageCheck,
  IconWifiOff
} from '@tabler/icons-react'
import { EmptyState, SkeletonCard } from '@/components/common'
import { Button } from '@/components/form'
import { ModulockerLogo } from '@/components/modulocker-logo'
import { useTheme } from '@/theme'
import type { ResidentPreEnrollState } from '../types'
import { RESIDENT_TERMS_ACCEPT_TEXTS as T } from './constants/texts'
import {
  useServicesAnswerTermsAccept,
  useServicesGetTermsAccept
} from './services'
import { TermsAcceptView } from './components'

const PageShell = ({ children }: { children: ReactNode }) => {
  const { theme } = useTheme()

  return (
    <div
      className="flex min-h-dvh w-full flex-col"
      style={{ backgroundColor: theme.background.secondary }}
    >
      <div className="mx-auto flex w-full max-w-3xl justify-center px-4 pt-6">
        <ModulockerLogo width="160px" />
      </div>
      {children}
    </div>
  )
}

const StateMessage = ({
  icon,
  message,
  children
}: {
  icon: ReactNode
  message: string
  children?: ReactNode
}) => (
  <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-stretch justify-center gap-4 px-4 py-10">
    <EmptyState icon={icon} message={message} />
    {children}
  </div>
)

const CondoResidentTermsAccept = () => {
  const { slug = '' } = useParams<{ slug: string }>()

  const [answered, setAnswered] = useState<ResidentPreEnrollState | null>(null)

  const { termsInfo, termsError, loadingTermsInfo, getTermsInfo } =
    useServicesGetTermsAccept(slug)
  const { answerTerms, loadingAnswer } = useServicesAnswerTermsAccept()

  const handleAnswer = async (accepted: boolean) => {
    try {
      await toast.promise(answerTerms(slug, accepted), {
        loading: accepted ? T.feedback.accepting : T.feedback.rejecting,
        success: accepted ? T.feedback.accepted : T.feedback.rejected,
        error: accepted ? T.feedback.acceptError : T.feedback.rejectError
      })
      setAnswered(accepted ? 'acked' : 'notAcked')
    } catch {
      return
    }
  }

  if (answered) {
    const acked = answered === 'acked'
    return (
      <PageShell>
        <StateMessage
          icon={
            acked ? <IconCircleCheck size={32} /> : <IconCircleX size={32} />
          }
          message={acked ? T.done.acked : T.done.notAcked}
        />
      </PageShell>
    )
  }

  if (loadingTermsInfo || (!termsInfo && !termsError)) {
    return (
      <PageShell>
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-6">
          <SkeletonCard mode="section" columnCount={2} actionCount={0} />
          <SkeletonCard mode="section" columnCount={2} actionCount={0} />
        </div>
      </PageShell>
    )
  }

  if (termsError) {
    if (termsError.response?.status === 404) {
      return (
        <PageShell>
          <StateMessage
            icon={<IconLinkOff size={32} />}
            message={T.states.notFound}
          />
        </PageShell>
      )
    }

    return (
      <PageShell>
        <StateMessage
          icon={<IconWifiOff size={32} />}
          message={T.states.networkError}
        >
          <Button
            label={T.states.retry}
            variant="primary"
            size="lg"
            fullWidth
            className="focus-visible:ring-2 focus-visible:ring-[#FF6500] focus-visible:ring-offset-2"
            onClick={() => getTermsInfo()}
          />
        </StateMessage>
      </PageShell>
    )
  }

  if (!termsInfo?.valid) {
    const alreadyAnswered =
      termsInfo?.state === 'acked' || termsInfo?.state === 'notAcked'
    return (
      <PageShell>
        <StateMessage
          icon={
            alreadyAnswered ? (
              <IconMessageCheck size={32} />
            ) : (
              <IconClockX size={32} />
            )
          }
          message={
            alreadyAnswered ? T.states.alreadyAnswered : T.states.expired
          }
        />
      </PageShell>
    )
  }

  return (
    <PageShell>
      <TermsAcceptView
        info={termsInfo}
        loading={loadingAnswer}
        onAnswer={handleAnswer}
      />
    </PageShell>
  )
}

export default CondoResidentTermsAccept
