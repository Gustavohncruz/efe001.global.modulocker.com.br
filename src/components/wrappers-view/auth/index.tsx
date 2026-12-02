import type { ReactNode } from 'react'
import classNames from 'classnames'
import { useTheme } from '@/theme'
import { ModulockerLogo } from '@/components/modulocker-logo'
import { Loading } from '@/components/common'

interface AuthWrapperProps {
  loading?: boolean
  children: ReactNode
}

const AuthWrapper = ({ children, loading = false }: AuthWrapperProps) => {
  const { theme, isMobile } = useTheme()
  return (
    <>
      <Loading active={loading} />
      <div className="flex flex-row justify-between h-screen w-screen items-center">
        {!isMobile && (
          <div
            className="flex justify-center w-1/2 h-screen"
            style={{ backgroundColor: theme.background.primary }}
          >
            <ModulockerLogo width="50%" />
          </div>
        )}
        <div
          className={classNames(
            'flex flex-col justify-center items-center w-1/2 h-screen px-4 py-2',
            isMobile ? 'w-full' : '',
          )}
          style={{ backgroundColor: theme.background.secondary }}
        >
          {isMobile && (
            <ModulockerLogo
              style={{
                maxWidth: '550px',
                minWidth: '50%',
                marginBottom: '2rem',
              }}
            />
          )}
          {children}
        </div>
      </div>
    </>
  )
}

export { AuthWrapper }
