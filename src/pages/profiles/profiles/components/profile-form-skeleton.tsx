import {
  FormActionsSkeleton,
  FormFieldSkeleton,
  FormTitleSkeleton,
  PermissionChecklistSkeleton
} from '../../components'

const FIELD_LABEL_WIDTHS = ['w-12', 'w-10', 'w-20']

const ProfileFormSkeleton = () => (
  <div className="flex flex-col gap-6">
    <div className="flex w-full flex-col gap-6 self-center lg:w-4/5">
      <div className="flex animate-pulse flex-col gap-6">
        <FormTitleSkeleton width="w-16" />
        {FIELD_LABEL_WIDTHS.map((width) => (
          <FormFieldSkeleton key={width} width={width} />
        ))}
        <FormTitleSkeleton width="w-40" />
      </div>
      <PermissionChecklistSkeleton />
    </div>
    <FormActionsSkeleton />
  </div>
)

export { ProfileFormSkeleton }
