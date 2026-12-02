import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconArrowBack } from '@tabler/icons-react'
import classNames from 'classnames'
import ProtectGuard from '@/protect-guard'
import { useTheme } from '@/theme'
import {
  IconButton,
  Loading,
  OVERLAY_LAYERS,
  ScrollToTopButton,
  Tooltip
} from '@/components/common'
import { useScrollLock } from '@/hooks/useScrollLock'
import { useAppDataStore } from '@/store'
import { useNavigationList } from '@/hooks/useNavigationList'
import { useOriginPath } from '@/hooks/useOriginPath'
import type { ContentHeader } from '@/types/common'
import { NavBar } from './nav-bar'
import { HeaderBar } from './header'

interface ContentWrapperProps {
  loading?: boolean
  children: ReactNode
  contentHeader?: ContentHeader
}

const SCROLL_GAP = 16

const ContentWrapper = ({
  loading = false,
  children,
  contentHeader
}: ContentWrapperProps) => {
  const location = useLocation()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [prevPathname, setPrevPathname] = useState(location.pathname)

  const { theme, isMobile, isTablet } = useTheme()

  const { pages } = useAppDataStore()
  const { handleNavList } = useNavigationList()

  const navigate = useNavigate()

  const goBackPath = useOriginPath(contentHeader?.goBack ?? '')

  useScrollLock(mobileNavOpen)

  const stickyHeaderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const header = stickyHeaderRef.current
    if (!header) return

    const root = document.documentElement
    const observer = new ResizeObserver(() => {
      root.style.scrollPaddingTop = `${header.offsetHeight + SCROLL_GAP}px`
    })
    observer.observe(header)

    return () => {
      observer.disconnect()
      root.style.scrollPaddingTop = ''
    }
  }, [])

  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname)
    if (mobileNavOpen) {
      setMobileNavOpen(false)
    }
  }

  const responsiveView = useMemo(
    () => isMobile || isTablet,
    [isMobile, isTablet]
  )

  const navList = useMemo(() => {
    if (pages.length) {
      return handleNavList()
    }
    return []
  }, [pages, handleNavList])

  return (
    <ProtectGuard>
      <Loading active={loading} />

      {responsiveView && (
        <>
          <div
            className={`fixed inset-0 touch-none overscroll-none bg-black/40 transition-opacity duration-300 ${mobileNavOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            style={{ zIndex: OVERLAY_LAYERS.drawer }}
            onClick={() => setMobileNavOpen(false)}
          />
          <div
            className={`fixed top-0 left-0 h-screen transition-transform duration-300 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`}
            style={{ zIndex: OVERLAY_LAYERS.drawer }}
          >
            <NavBar listItems={navList} />
          </div>
        </>
      )}

      <div
        className="min-h-screen w-full"
        style={{ backgroundColor: theme.background.primary }}
      >
        <div className="flex min-h-screen">
          {!responsiveView && <NavBar listItems={navList} />}
          <div
            className={classNames('mx-0.5 flex w-full min-w-0 flex-col', {
              'mr-4 ml-5': !responsiveView
            })}
          >
            <div
              ref={stickyHeaderRef}
              className="sticky top-0 z-10"
              style={{ backgroundColor: theme.background.primary }}
            >
              <HeaderBar
                onToggleNav={() => setMobileNavOpen((prev) => !prev)}
              />
              <div
                className={classNames(
                  'flex w-full rounded-tl-lg rounded-tr-lg p-4',
                  {
                    'px-2.5 py-3': isMobile
                  }
                )}
                style={{ backgroundColor: theme.background.secondary }}
              >
                {contentHeader && (
                  <div className="mb-2 flex w-full justify-between transition-all duration-300">
                    <div className="flex w-full flex-col">
                      {contentHeader.breadcrumbs && (
                        <div
                          className="mb-2 w-full text-sm"
                          style={{ color: theme.text.opacity }}
                        >
                          {contentHeader.breadcrumbs.map(
                            (breadcrumb, index) => (
                              <Fragment key={index}>
                                <span>{'>'}</span>
                                <span className="mx-1.5">{breadcrumb}</span>
                              </Fragment>
                            )
                          )}
                        </div>
                      )}
                      <div className="flex flex-wrap justify-between gap-2">
                        <div className="flex items-center gap-4">
                          <div
                            className="rounded-sm p-2"
                            style={{
                              backgroundColor: theme.background.success,
                              color: theme.text.secondary
                            }}
                          >
                            {contentHeader.Icon}
                          </div>
                          <div
                            className="flex text-xl font-medium"
                            style={{ color: theme.text.primary }}
                          >
                            {contentHeader.title}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {contentHeader.actions}
                          {(contentHeader.goBack || contentHeader.onGoBack) && (
                            <Tooltip text="Voltar">
                              <IconButton
                                onClick={() =>
                                  contentHeader.onGoBack
                                    ? contentHeader.onGoBack()
                                    : navigate(goBackPath)
                                }
                              >
                                <IconArrowBack
                                  size={25}
                                  style={{ color: theme.text.primary }}
                                />
                              </IconButton>
                            </Tooltip>
                          )}
                        </div>
                      </div>
                      {contentHeader.toolbar && (
                        <div className="mt-3 w-full">
                          {contentHeader.toolbar}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="mb-4 flex flex-1 flex-col">{children}</div>
          </div>
        </div>
      </div>

      {!mobileNavOpen && <ScrollToTopButton />}
    </ProtectGuard>
  )
}

export { ContentWrapper }
