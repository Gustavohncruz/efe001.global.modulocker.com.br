import { SkeletonBlock } from '@/components/common'

/**
 * @param width classe de largura do texto do título, ex.: `w-24`
 */
const FormTitleSkeleton = ({ width }: { width: string }) => (
  <div className="flex flex-col gap-2">
    <div className="flex h-6 items-center gap-2">
      <SkeletonBlock className="h-5 w-5" />
      <SkeletonBlock className={`h-4 ${width}`} />
    </div>
    <SkeletonBlock className="h-px w-full rounded-none" />
  </div>
)

/**
 * @param width classe de largura do rótulo, ex.: `w-16`
 */
const FormFieldSkeleton = ({ width }: { width: string }) => (
  <div className="flex flex-col gap-1">
    <div className="flex h-5 items-center">
      <SkeletonBlock className={`h-3 ${width}`} />
    </div>
    <SkeletonBlock className="h-[38px] w-full rounded-md" />
  </div>
)

const FormActionsSkeleton = () => (
  <div className="flex w-full animate-pulse items-center justify-end gap-3 self-center pt-2 lg:w-4/5">
    <SkeletonBlock className="h-[38px] w-[110px] rounded-md" />
    <SkeletonBlock className="h-[38px] w-[110px] rounded-md" />
  </div>
)

export { FormActionsSkeleton, FormFieldSkeleton, FormTitleSkeleton }
