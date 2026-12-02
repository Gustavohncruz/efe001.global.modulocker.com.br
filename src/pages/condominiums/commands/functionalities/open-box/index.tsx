import { useEffect, useRef, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { StepTabs, type StepStatus } from '@/components/wrappers-view'
import { CommandPanel } from '../../components'
import { useServicesOpenBox } from '../../services'
import type {
  IOpenBoxStatusResponse,
  IOpenBoxTokenResponse,
  OpenBoxOutcome
} from '../../types'
import { BoxStep } from './box-step'
import { ManagerStep } from './manager-step'
import { ResultStep } from './result-step'
import { TokenStep } from './token-step'

interface OpenBoxProps {
  serialNumber: string
  tag?: number
}

const MAX_ATTEMPTS = 3
const STATUS_POLL_MS = 2000
const STATUS_TIMEOUT_MS = 30000

const OpenBox: FC<OpenBoxProps> = ({ serialNumber, tag: initialTag }) => {
  const firstStep = initialTag === undefined ? 0 : 1
  const [step, setStep] = useState(firstStep)
  const [tag, setTag] = useState<number | undefined>(initialTag)
  const [managerId, setManagerId] = useState('')
  const [request, setRequest] = useState<IOpenBoxTokenResponse>()
  const [token, setToken] = useState('')
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS)
  const [tokenError, setTokenError] = useState<string>()
  const [locked, setLocked] = useState(false)
  const [outcome, setOutcome] = useState<OpenBoxOutcome>('opening')
  const [status, setStatus] = useState<IOpenBoxStatusResponse>()

  const pollRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pollGenRef = useRef(0)

  const {
    modules,
    refreshModules,
    managers,
    requestOpenBoxToken,
    confirmOpenBoxToken,
    getOpenBoxStatus,
    loadingModules,
    loadingManagers,
    requestingToken,
    confirmingToken
  } = useServicesOpenBox(serialNumber)

  useEffect(
    () => () => {
      pollGenRef.current += 1
      clearTimeout(pollRef.current)
    },
    []
  )

  const sendToken = async (id: string) => {
    if (tag === undefined) return

    const response = await requestOpenBoxToken({
      serialNumber,
      tag,
      managerId: id
    }).catch(() => undefined)

    if (!response) return false

    setManagerId(id)
    setRequest(response)
    setToken('')
    setAttemptsLeft(MAX_ATTEMPTS)
    setTokenError(undefined)
    setLocked(false)
    setStep(2)
    return true
  }

  /**
   * @param requestId pedido de abertura confirmado
   * @param polling `true` enquanto o equipamento ainda não deu o desfecho; sem
   * ele a consulta só preenche o resumo
   */
  const watchStatus = (requestId: string, polling: boolean) => {
    const startedAt = Date.now()
    const generation = ++pollGenRef.current

    const tick = async () => {
      const response = await getOpenBoxStatus(requestId).catch(() => undefined)

      if (generation !== pollGenRef.current) return

      if (response) setStatus(response)
      if (!polling) return

      if (response && response.status !== 'opening') {
        setOutcome(response.status)
        return
      }

      if (Date.now() - startedAt >= STATUS_TIMEOUT_MS) {
        setOutcome('timeout')
        return
      }

      pollRef.current = setTimeout(tick, STATUS_POLL_MS)
    }

    tick()
  }

  const showResult = (requestId: string, result: OpenBoxOutcome) => {
    setStatus(undefined)
    setOutcome(result)
    setStep(3)
    watchStatus(requestId, result === 'opening')
  }

  const confirm = async () => {
    if (!request) return

    const response = await confirmOpenBoxToken({
      requestId: request.requestId,
      token
    }).catch(() => undefined)

    if (!response) return

    setAttemptsLeft(response.attemptsLeft)

    switch (response.status) {
      case 'opening':
        showResult(request.requestId, 'opening')
        return
      case 'refused':
        showResult(request.requestId, 'refused')
        return
      case 'failed':
        showResult(request.requestId, 'rejected')
        return
      case 'invalid_token':
        setToken('')
        setTokenError('Token incorreto. Confira os 8 dígitos com o gestor.')
        return
      case 'blocked':
        setToken('')
        setLocked(true)
        setTokenError(
          'Token bloqueado depois de 3 erros. Envie outro token para o gestor.'
        )
        return
      case 'expired':
        setLocked(true)
        setTokenError('O token expirou. Envie outro token para o gestor.')
        return
    }
  }

  const restart = () => {
    pollGenRef.current += 1
    clearTimeout(pollRef.current)
    setTag(initialTag)
    setManagerId('')
    setRequest(undefined)
    setToken('')
    setTokenError(undefined)
    setLocked(false)
    setStatus(undefined)
    setOutcome('opening')
    setStep(firstStep)
    refreshModules()
  }

  const stepStatus = (index: number): StepStatus => {
    if (index < step) return 'success'
    if (index === 3 && step === 3 && outcome !== 'opening') {
      return outcome === 'opened' ? 'success' : 'error'
    }
    return undefined
  }

  const steps = [
    {
      title: 'Box',
      content: (
        <BoxStep
          modules={modules}
          loading={loadingModules}
          selected={tag}
          onSelect={setTag}
          onNext={() => setStep(1)}
        />
      )
    },
    {
      title: 'Gestor',
      content: (
        <ManagerStep
          managers={managers}
          loading={loadingManagers}
          sending={requestingToken}
          managerId={managerId}
          onBack={() => setStep(0)}
          onSend={sendToken}
        />
      )
    },
    {
      title: 'Token',
      content: request && (
        <TokenStep
          managerName={request.managerName}
          expiresAt={request.expiresAt}
          token={token}
          attemptsLeft={attemptsLeft}
          error={tokenError}
          locked={locked}
          confirming={confirmingToken}
          resending={requestingToken}
          onTokenChange={(value) => {
            setToken(value)
            if (!locked) setTokenError(undefined)
          }}
          onExpire={() => {
            setLocked(true)
            setTokenError('O token expirou. Envie outro token para o gestor.')
          }}
          onResend={() =>
            sendToken(managerId).then(
              (sent) => sent && toast.success('Novo token enviado ao gestor.')
            )
          }
          onBack={() => setStep(1)}
          onConfirm={confirm}
        />
      )
    },
    {
      title: 'Confirmação',
      content: tag !== undefined && request && (
        <ResultStep
          serialNumber={serialNumber}
          tag={tag}
          managerName={request.managerName}
          outcome={outcome}
          status={status}
          onRestart={restart}
        />
      )
    }
  ].map((item, index) => ({ ...item, status: stepStatus(index) }))

  return (
    <CommandPanel
      title="Abrir box"
      loading={step === 0 && loadingModules}
      onAction={step === 0 ? refreshModules : undefined}
    >
      <StepTabs steps={steps} activeStep={step} />
    </CommandPanel>
  )
}

export { OpenBox }
