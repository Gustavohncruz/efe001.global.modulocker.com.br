export const IMPORT_BASE_PATH = '/condominiums/import-pipeline'

export const pipelinePath = (pipelineId: string) =>
  `${IMPORT_BASE_PATH}/${pipelineId}`
