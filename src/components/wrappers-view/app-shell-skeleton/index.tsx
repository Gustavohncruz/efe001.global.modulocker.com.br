import type { FC } from 'react'
import { SkeletonBlock } from '@/components/common'
import { useTheme } from '@/theme'

const NAV_ITEM_WIDTHS = [
  'w-32',
  'w-20',
  'w-28',
  'w-16',
  'w-24',
  'w-28',
  'w-24',
  'w-36',
  'w-32',
  'w-30',
  'w-24',
  'w-28'
]

interface AppShellSkeletonProps {
  bannerCount?: number
  cardCount?: number
}

/**
 * @param bannerCount faixas largas desenhadas no topo do conteúdo
 * @param cardCount cartões de métrica desenhados abaixo das faixas
 */
const AppShellSkeleton: FC<AppShellSkeletonProps> = ({
  bannerCount = 3,
  cardCount = 8
}) => {
  const { theme, isMobile, isTablet } = useTheme()

  const responsiveView = isMobile || isTablet

  const card = {
    borderColor: theme.border.secondary,
    backgroundColor: theme.background.primary
  }

  return (
    <div
      className="min-h-screen w-full animate-pulse"
      style={{ backgroundColor: theme.background.primary }}
    >
      <div className="flex min-h-screen">
        {!responsiveView && (
          <nav
            className="min-w-70 h-screen shrink-0 sticky top-0"
            style={{ backgroundColor: theme.background.secondary }}
          >
            <div className="flex justify-center my-6">
              <SkeletonBlock className="h-10 w-40" />
            </div>
            <ul className="flex flex-col gap-1 pl-2">
              {NAV_ITEM_WIDTHS.map((width, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <SkeletonBlock className="h-5 w-5" />
                    <SkeletonBlock className={`h-3.5 ${width}`} />
                  </div>
                  <SkeletonBlock className="h-3 w-3" />
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div
          className={`flex flex-col w-full mx-0.5 min-w-0${responsiveView ? '' : ' ml-5 mr-4'}`}
        >
          <div className="flex justify-between items-center py-6 w-full">
            {responsiveView ? (
              <div className="flex gap-5 items-center">
                <SkeletonBlock className="h-7 w-7" />
                <SkeletonBlock className="h-8 w-32" />
              </div>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-3">
              <SkeletonBlock className="h-7 w-7 rounded-full" />
              <SkeletonBlock className="h-9 w-40 rounded-2xl" />
            </div>
          </div>

          <div
            className={`flex rounded-tl-lg rounded-tr-lg w-full ${isMobile ? 'py-3 px-2.5' : 'p-4'}`}
            style={{ backgroundColor: theme.background.secondary }}
          >
            <div className="flex items-center gap-4 mb-2">
              <SkeletonBlock className="h-10 w-10 rounded-sm" />
              <SkeletonBlock className="h-5 w-56" />
            </div>
          </div>

          <div
            className={`relative flex flex-col flex-1 mb-4 pb-12 pt-2 gap-3 rounded-bl-lg rounded-br-lg ${isMobile ? 'px-2.5' : 'px-4'}`}
            style={{ backgroundColor: theme.background.secondary }}
          >
            <div className="flex items-center justify-between gap-3 pt-2">
              <SkeletonBlock className="h-3.5 w-56" />
              <SkeletonBlock className="h-9 w-64 rounded-lg" />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {Array.from({ length: bannerCount }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-xl border p-4 flex flex-col gap-4"
                  style={card}
                >
                  <div className="flex items-center justify-between gap-3">
                    <SkeletonBlock className="h-3 w-24" />
                    <SkeletonBlock className="h-3 w-28" />
                  </div>
                  <div className="flex items-end gap-3">
                    <SkeletonBlock className="h-9 w-16" />
                    <SkeletonBlock className="h-3 w-32 mb-1.5" />
                  </div>
                </div>
              ))}
            </div>

            <SkeletonBlock className="h-2.5 w-28 mt-2" />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: cardCount }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-xl border p-4 flex flex-col gap-4"
                  style={card}
                >
                  <div className="flex items-start justify-between gap-3">
                    <SkeletonBlock className="h-2.5 w-24" />
                    <SkeletonBlock className="h-8 w-8 rounded-lg" />
                  </div>
                  <SkeletonBlock className="h-8 w-24" />
                  <SkeletonBlock className="h-2.5 w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export { AppShellSkeleton }
