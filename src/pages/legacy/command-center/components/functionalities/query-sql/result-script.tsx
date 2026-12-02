/* eslint-disable @typescript-eslint/no-explicit-any */

import type { FC } from 'react'

interface ResultScriptProps {
  result: any
}

const ResultScript: FC<ResultScriptProps> = ({ result }) => {
  return (
    <div className="flex justify-start align-middle">
      <pre className="font-mono">{JSON.stringify(result, null, 2)}</pre>
    </div>
  )
}

export { ResultScript }
