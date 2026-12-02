import type { FC, ReactNode } from 'react'
import { SkeletonBlock } from '@/components/common'

/** Skeleton do formulário de modulocker (ModulockerStep + FormWrapper). */
const ModulockerFormSkeleton: FC = () => (
  <div className="flex animate-pulse flex-col gap-6">
    <div className="flex w-full flex-col gap-6 self-center lg:w-4/5">
      <div className="flex flex-col gap-2">
        <SkeletonBlock className="h-3 w-24" />
        <SkeletonBlock className="h-11 w-full rounded-lg" />
      </div>
      <div className="flex flex-col gap-2">
        <SkeletonBlock className="h-3 w-20" />
        <SkeletonBlock className="h-11 w-full rounded-lg" />
      </div>
    </div>

    <div className="flex w-full items-center justify-end gap-3 self-center pt-2 lg:w-4/5">
      <SkeletonBlock className="h-9 w-28 rounded-md" />
      <SkeletonBlock className="h-9 w-28 rounded-md" />
    </div>
  </div>
)

interface ModulockerBoxesSkeletonProps {
  /** Quantos módulos desenhar enquanto o modulocker não responde. */
  moduleCount?: number
  /** Ações reais desenhadas no lugar do placeholder — o `RefreshButton` girando. */
  actions?: ReactNode
}

/** Skeleton do mapa de boxes (BuilderLocker), no mesmo formato dos módulos. */
const ModulockerBoxesSkeleton: FC<ModulockerBoxesSkeletonProps> = ({
  moduleCount = 2,
  actions
}) => (
  <>
    <div className="flex justify-end">
      {actions ?? (
        <SkeletonBlock className="h-8 w-8 animate-pulse rounded-full" />
      )}
    </div>

    <div className="flex w-full animate-pulse flex-col items-center pb-2">
      <SkeletonBlock className="my-1.5 h-3 w-56" />

      <div className="flex w-full justify-center overflow-hidden">
        {Array.from({ length: moduleCount }).map((_, moduleIndex) => (
          <div
            key={moduleIndex}
            className="grid shrink-0 grid-cols-2 gap-px rounded p-[5px]"
          >
            {Array.from({ length: 28 }).map((_, boxIndex) => (
              <SkeletonBlock
                key={boxIndex}
                className="h-[30px] w-[120px] rounded-[1px]"
                style={{ opacity: boxIndex % 3 === 0 ? 0.5 : 1 }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  </>
)

export { ModulockerBoxesSkeleton, ModulockerFormSkeleton }
