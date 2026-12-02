import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Formik } from 'formik'
import { IconSend } from '@tabler/icons-react'
import { Modal, ModalContainer } from '@/components/common'
import { Select } from '@/components/form'
import { useTheme } from '@/theme'
import { formatPhone } from '@/utils'
import type { IVoltsOwnersResponse } from '../../types'
import { selectOwnerSchema as validationSchema } from '../schema'
import { useServicesGetVoltsOwnersList } from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface ModalSelectOwnerProps {
  open: boolean
  title?: string
  description?: string
  /** Remove da lista o administrador atual do dispositivo (troca). */
  excludePhone?: string
  /** Exige confirmação extra antes de disparar a atribuição. */
  requireConfirm?: boolean
  loading?: boolean
  onClose: () => void
  onConfirm: (ownerId: string) => void
}

const ModalSelectOwner = ({
  open,
  title = 'Atribuir Dispositivo(s) ao Administrador',
  description = 'Selecione um administrador para os dispositivos selecionados.',
  excludePhone,
  requireConfirm = false,
  loading = false,
  onClose,
  onConfirm
}: ModalSelectOwnerProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false)

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()

  const { ownersData, loadingOwners } = useServicesGetVoltsOwnersList()

  const owners = useMemo(
    () =>
      ((ownersData ?? []) as IVoltsOwnersResponse[])
        .filter((owner) => !excludePhone || owner.phone !== excludePhone)
        .map((owner) => ({
          value: owner.id,
          label: `${owner.name} (${formatPhone(owner.phone)})`
        })),
    [ownersData, excludePhone]
  )

  const handleInviteOwner = () => {
    onClose()
    navigate('/voltstation/owners/invite', { state: { from: origin } })
  }

  return (
    <Formik
      initialValues={{ owner: '' }}
      validationSchema={validationSchema}
      onSubmit={(values, { resetForm }) => {
        setConfirmOpen(false)
        onConfirm(values.owner)
        resetForm()
      }}
    >
      {({ values, submitForm }) => (
        <>
          <ModalContainer
            title={title}
            open={open}
            onClose={onClose}
            onConfirm={() =>
              requireConfirm && values.owner
                ? setConfirmOpen(true)
                : submitForm()
            }
            confirmText="Atribuir"
            loading={loading}
          >
            <Form className="flex flex-col gap-4">
              <p className="text-sm" style={{ color: theme.text.secondary }}>
                {description}
              </p>
              <Select
                name="owner"
                label="Administrador"
                options={owners}
                searchable
                loading={loadingOwners}
                required
              />
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1.5 self-end text-sm font-semibold"
                style={{ color: theme.decoration.main }}
                onClick={handleInviteOwner}
              >
                <IconSend size={14} />
                Convidar novo Administrador
              </button>
            </Form>
          </ModalContainer>

          {requireConfirm && (
            <Modal
              open={confirmOpen}
              title="Confirmação da troca de administrador"
              text="Tem certeza que deseja atribuir a este administrador o controle do dispositivo?"
              onClose={() => setConfirmOpen(false)}
              onConfirm={submitForm}
              loading={loading}
            />
          )}
        </>
      )}
    </Formik>
  )
}

export { ModalSelectOwner }
