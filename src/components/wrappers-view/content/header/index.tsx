import { type FC, useMemo, useRef, useState } from 'react'
import {
  IconSunOff,
  IconSunHigh,
  IconLogout,
  IconUserScan,
  IconMenu2
} from '@tabler/icons-react'
import { useTheme, useThemeMode } from '@/theme'
import {
  IconButton,
  ContextMenu,
  IconMenuList,
  Loading,
  Tooltip
} from '@/components/common'
import { ModulockerLogo } from '@/components/modulocker-logo'
import { useLoginStore } from '@/store'
import { useSignOut } from '@/services/authentication'
import { ModalChooseAccount } from './modal-choose-account'
import { NotificationsBell } from './notifications-bell'
import { useNavigate } from 'react-router-dom'
import { simpleName } from '@/utils'

const ThemeTooggle = () => {
  const { theme, toggleMode } = useTheme()
  const mode = useThemeMode()
  return (
    <div className="flex">
      <Tooltip text={mode === 'light' ? 'Escuro' : 'Claro'}>
        <IconButton onClick={toggleMode}>
          {mode === 'light' ? (
            <IconSunOff size={22} color={theme.text.primary} />
          ) : (
            <IconSunHigh size={22} color={theme.text.primary} />
          )}
        </IconButton>
      </Tooltip>
    </div>
  )
}

const UserButton: FC<{ children: string }> = ({ children }) => {
  const { theme } = useTheme()
  const [modalAccount, setModalAccount] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const { currentAccount } = useLoginStore()
  const navigate = useNavigate()

  const { mutate: signOut, isLoading: loadingSignOut } = useSignOut()

  const handleSignOut = () => {
    signOut().then(() => {
      navigate('/authentication/login')
    })
  }

  const handleName = (name: string) => {
    const trimmed = name.trim()
    return trimmed.length > 20 ? trimmed.split(/\s+/)[0] : trimmed
  }

  const loading = useMemo(() => loadingSignOut, [loadingSignOut])
  return (
    <>
      <Loading active={loading} />
      <div ref={containerRef} className="relative">
        <div
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex max-h-full max-w-42.5 cursor-pointer justify-center rounded-2xl border px-5 py-1 text-sm transition-colors hover:bg-black/5 active:bg-black/15"
          style={{
            borderColor: theme.border.secondary,
            color: theme.text.primary
          }}
        >
          {handleName(children)}
        </div>
        <ContextMenu
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          containerRef={containerRef}
        >
          <div
            className="my-1 px-4 text-sm"
            style={{ color: theme.text.primary }}
          >
            {currentAccount?.type.toUpperCase()}
          </div>
          <IconMenuList
            list={[
              {
                Icon: <IconUserScan size={14} />,
                label: 'Contas',
                fn: () => setModalAccount(true)
              },
              {
                Icon: <IconLogout size={14} />,
                label: 'Sair',
                fn: handleSignOut
              }
            ]}
          />
        </ContextMenu>
      </div>

      <ModalChooseAccount
        open={modalAccount}
        onClose={() => setModalAccount(false)}
      />
    </>
  )
}

const HeaderBar: FC<{ onToggleNav?: () => void }> = ({ onToggleNav }) => {
  const { theme, isMobile, isTablet } = useTheme()
  const { user } = useLoginStore()
  const responsiveView = useMemo(
    () => isMobile || isTablet,
    [isMobile, isTablet]
  )
  return (
    <div className="flex w-full justify-between py-6">
      <div className="flex items-center gap-5">
        {responsiveView && (
          <>
            <IconMenu2
              size={30}
              className="cursor-pointer"
              onClick={onToggleNav}
              style={{ color: theme.text.secondary }}
            />
            <ModulockerLogo className="h-8.5 w-auto" />
          </>
        )}
      </div>
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          <NotificationsBell />
          <ThemeTooggle />
        </div>
        <UserButton>{simpleName(user?.name) || 'Usuário'}</UserButton>
      </div>
    </div>
  )
}

export { HeaderBar }
