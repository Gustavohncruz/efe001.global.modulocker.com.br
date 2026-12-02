import {
  FormActionsSkeleton,
  FormFieldSkeleton,
  FormTitleSkeleton,
  PermissionChecklistSkeleton
} from '../../components'

const FIELD_LABEL_WIDTHS = ['w-12', 'w-20', 'w-16']

const ResourceFormSkeleton = () => (
  <div className="flex flex-col gap-6">
    <div className="flex w-full flex-col gap-6 self-center lg:w-4/5">
      <div className="flex animate-pulse flex-col gap-6">
        <FormTitleSkeleton width="w-24" />
        {FIELD_LABEL_WIDTHS.map((width) => (
          <FormFieldSkeleton key={width} width={width} />
        ))}
        <FormTitleSkeleton width="w-40" />
      </div>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 xl:col-span-4">
          <PermissionChecklistSkeleton describedItems={false} />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <PermissionChecklistSkeleton />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <PermissionChecklistSkeleton />
        </div>
      </div>
    </div>
    <FormActionsSkeleton />
  </div>
)

export { ResourceFormSkeleton }
