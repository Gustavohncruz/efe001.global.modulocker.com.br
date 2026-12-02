import { EmptyState, KeyValueGrid, SectionTitle } from '@/components/common'

interface StatusDetailsProps {
  title: string
  data?: object
}

const StatusDetails = ({ title, data }: StatusDetailsProps) => (
  <div className="flex flex-col gap-3">
    <SectionTitle title={title} />
    {data && Object.keys(data).length ? (
      <KeyValueGrid data={data as Record<string, unknown>} />
    ) : (
      <EmptyState message="O equipamento não informou estes dados." />
    )}
  </div>
)

export { StatusDetails }
