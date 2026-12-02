/* eslint-disable react-hooks/exhaustive-deps */
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconEdit,
  IconUserPlus,
  IconShieldPlus,
  IconCreditCard
} from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import { useLoginStore } from '@/store'
import type { IOwnerResponse } from '../../types'
import { useServiceOwners } from '../services'
import { ModalAddOwner } from './modal-add-owner'
import { ModalAddAdmin } from './modal-add-admin'
import { ModalEfiPayData } from './modal-efipay-data'
import { ModalSumupData } from './modal-sumup-data'
import type { IProfilesResponse } from '@/pages/profiles/types'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface OwnersContextMenuProps {
  data: IOwnerResponse
  refetch?: () => void
}

const OwnersContextMenu = ({ data, refetch }: OwnersContextMenuProps) => {
  const [ownerModal, setOwnerModal] = useState(false)
  const [adminModal, setAdminModal] = useState(false)
  const [efiPayModal, setEfiPayModal] = useState(false)
  const [sumupModal, setSumupModal] = useState(false)

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'
  const isGvOwner = currentAccount?.type === 'gvowner'

  const {
    ownersLoading,
    sumupSettings,
    getSumupSettings,
    profileData,
    getProfile,
    ownerPayment,
    getOwnerPayment
  } = useServiceOwners()

  const handleOwner = () => {
    getProfile('gvowner').then(() => setOwnerModal(true))
  }

  const handleEfiPay = () => {
    getOwnerPayment(data.id).then(() => setEfiPayModal(true))
  }

  const handleSumup = () => {
    getSumupSettings(data.id).then(() => setSumupModal(true))
  }

  const profileType = useMemo(
    () => (profileData?.length ? profileData[0] : {}) as IProfilesResponse,
    [profileData]
  )

  const items = useMemo(() => {
    const backofficeItems = {
      Icon: <IconShieldPlus size={14} />,
      label: 'Incluir Gestor',
      fn: handleOwner
    }

    const notOwnerItems = [
      {
        Icon: <IconCreditCard size={14} />,
        label: 'Dados EfiPay',
        fn: handleEfiPay
      },
      {
        Icon: <IconCreditCard size={14} />,
        label: 'Dados Sumup',
        fn: handleSumup
      }
    ]

    const commonList = [
      {
        Icon: <IconEdit size={14} />,
        label: 'Editar',
        fn: () => navigate(data.id, { state: { from: origin } })
      },
      {
        Icon: <IconUserPlus size={14} />,
        label: 'Incluir Admin.',
        fn: () => setAdminModal(true)
      }
    ]

    if (isBackoffice) {
      return [...commonList, backofficeItems, ...notOwnerItems]
    }
    if (isGvOwner) {
      return [...commonList]
    }
    return [...commonList, ...notOwnerItems]
  }, [
    data.id,
    handleOwner,
    handleEfiPay,
    handleSumup,
    isBackoffice,
    isGvOwner,
    navigate
  ])

  return (
    <>
      <RowOptions items={items} />
      <ModalAddOwner
        open={ownerModal}
        loading={ownersLoading}
        onClose={() => setOwnerModal(false)}
        onConfirm={() => {
          setOwnerModal(false)
          refetch?.()
        }}
        owner={data.id}
        profile={profileType}
      />
      <ModalAddAdmin
        open={adminModal}
        loading={ownersLoading}
        onClose={() => setAdminModal(false)}
        onConfirm={() => {
          setAdminModal(false)
          refetch?.()
        }}
        owner={data.id}
      />
      <ModalEfiPayData
        open={efiPayModal}
        loading={ownersLoading}
        onClose={() => setEfiPayModal(false)}
        onConfirm={() => {
          setEfiPayModal(false)
          refetch?.()
        }}
        owner={data}
        efipay={ownerPayment}
      />
      <ModalSumupData
        open={sumupModal}
        loading={ownersLoading}
        onClose={() => setSumupModal(false)}
        onConfirm={() => {
          setSumupModal(false)
          refetch?.()
        }}
        owner={data}
        sumup={sumupSettings}
      />
    </>
  )
}

export { OwnersContextMenu }
