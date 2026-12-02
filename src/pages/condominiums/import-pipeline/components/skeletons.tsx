import type { FC, ReactNode } from 'react'
import { SkeletonBlock, SkeletonCard } from '@/components/common'

interface PipelineDetailSkeletonProps {
  /** Quantas etapas desenhar enquanto a análise não responde. */
  stageCount?: number
  /** Ações reais desenhadas junto dos placeholders — o `RefreshButton` girando. */
  actions?: ReactNode
}

const PipelineDetailSkeleton: FC<PipelineDetailSkeletonProps> = ({
  stageCount = 4,
  actions
}) => (
  <>
    <div className="flex animate-pulse flex-wrap items-center gap-3">
      <SkeletonBlock className="h-5 w-28 rounded-full" />
      <SkeletonBlock className="h-3 w-36 opacity-50" />
      <SkeletonBlock className="h-3 w-24 opacity-50" />
    </div>

    <div className="flex animate-pulse flex-wrap items-center gap-3">
      <SkeletonBlock className="h-5 w-32 rounded-full" />
      <SkeletonBlock className="h-3 w-40 opacity-50" />

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <SkeletonBlock className="h-8 w-36 rounded-md" />
        <SkeletonBlock className="h-8 w-28 rounded-md" />
        {actions}
      </div>
    </div>

    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} mode="stat" />
      ))}
    </div>

    <div className="flex flex-col gap-3">
      {Array.from({ length: stageCount }).map((_, i) => (
        <SkeletonCard key={i} mode="accordion" />
      ))}
    </div>
  </>
)

export { PipelineDetailSkeleton }
