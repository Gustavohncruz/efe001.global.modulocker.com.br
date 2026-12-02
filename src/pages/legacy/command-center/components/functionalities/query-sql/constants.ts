export const TABLE_LIST = [
  'tb_admin_collect',
  'tb_hardware_model',
  'tb_appupdate_req',
  'tb_modulocker_graph_box',
  'tb_boxes_scenario',
  'tb_modulocker_graph_template',
  'tb_bridges_config',
  'tb_network_signal_log',
  'tb_business_model',
  'tb_notification',
  'tb_cahta_tickets',
  'tb_offline_reboot',
  'tb_complementos',
  'tb_pending_box_status',
  'tb_correios_logs',
  'tb_pending_delivery',
  'tb_credentials',
  'tb_tipos_complementos',
  'tb_dam_actions',
  'tb_transactions',
  'tb_drivers_config',
  'tb_usuarios',
] as const

export const SCRIPT_COMMANDS = [
  {
    command: 'files.list(path)',
    example: "[/script] files.list('/')",
  },
  {
    command: "files.list(path, 'recursive')",
    example: "[/script] files.list('/data', 'recursive')",
  },
  {
    command: 'files.read(path)',
    example: "[/script] files.read('/config.txt')",
  },
  {
    command: 'files.write(path, content)',
    example: "[/script] files.write('/config.txt', 'conteudo aqui')",
  },
  {
    command: 'files.remove(path)',
    example: "[/script] files.remove('/tmp/arquivo.txt')",
  },
  {
    command: 'files.remove([paths])',
    example: "[/script] files.remove(['/tmp/a.txt', '/tmp/b.txt'])",
  },
  {
    command: 'files.mkdir(path)',
    example: "[/script] files.mkdir('/minha_pasta')",
  },
  {
    command: 'files.exists(path)',
    example: "[/script] files.exists('/config.txt')",
  },
  {
    command: 'files.info(path)',
    example: "[/script] files.info('/config.txt')",
  },
  {
    command: 'files.copy(src, dst)',
    example: "[/script] files.copy('/a.txt', '/b.txt')",
  },
  {
    command: 'files.move(src, dst)',
    example: "[/script] files.move('/a.txt', '/novo/a.txt')",
  },
] as const

export const WARNING_KEYWORDS = ['drop', 'delete', 'update'] as const

export const SCRIPT_PREFIX = '[/script]'
