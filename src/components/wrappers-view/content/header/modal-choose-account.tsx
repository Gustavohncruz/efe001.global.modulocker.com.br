import { useMemo } from 'react'
import { Formik, Form } from 'formik'
import toast from 'react-hot-toast'
import { ModalContainer } from '@/components/common'
import { RadioList } from '@/components/form'
import { useLoginStore } from '@/store'
import { useNewCurrAccount } from '@/services/authentication'
import { deconverter } from '@/helpers/crypto'

interface ModalChooseAccountProps {
  open: boolean
  onClose: () => void
}

const ModalChooseAccount: React.FC<ModalChooseAccountProps> = ({
  open,
  onClose
}) => {
  const { accounts, currentAccount, user } = useLoginStore()

  const { mutate: newCurrAccount, isLoading: loading } = useNewCurrAccount()

  const currAccount = useMemo(
    () => ({
      id: deconverter(currentAccount?.id || '')
    }),
    [currentAccount]
  )

  const accountsList = useMemo(() => accounts ?? [], [accounts])

  const list = useMemo(
    () =>
      accountsList.map((acc) => ({
        value: acc.id,
        label: `${acc.type.toUpperCase()} - ${acc.profile.toUpperCase()}`
      })),
    [accountsList]
  )

  return (
    <Formik
      initialValues={{ account: currAccount.id }}
      onSubmit={(values) => {
        const newAccount = accountsList.find((acc) => acc.id === values.account)

        if (!newAccount) return

        toast.promise(
          newCurrAccount(
            {
              id: values.account,
              type: newAccount.type,
              userId: user?.id || ''
            },
            { goHome: true }
          ).then(() => onClose()),
          {
            loading: 'Enviando...',
            success: `${newAccount.type.toUpperCase()} - ${newAccount.profile.toUpperCase()}`
          }
        )
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Escolher Conta"
          open={open}
          onClose={onClose}
          onConfirm={submitForm}
          loading={loading}
        >
          <Form>
            <RadioList name="account" options={list} />
          </Form>
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalChooseAccount }
