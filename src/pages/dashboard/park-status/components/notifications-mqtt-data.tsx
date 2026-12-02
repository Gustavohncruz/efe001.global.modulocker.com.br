/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo } from 'react'
import dayjs from 'dayjs'
import { useMqttTopic } from '@/hooks/useMqtt'
import { useParkStatusContext } from '../hooks/use-park-status-context'
import { useServicesGetParkStatus } from '../services'
import type { ParkStatusItem } from '../../types'
import { useTheme } from '@/theme/theme-wrapper'

// Routing key AMQP 'parkstatus.notifier.rk' -> tópico MQTT.
const PARK_STATUS_TOPIC = 'parkstatus/notifier/rk'

const notificationType = {
  0: 'ModulockerAlive',
  1: 'BridgeAlive',
  2: 'NetworkIssue',
  3: 'PowerOutage',
  4: 'BatteryStatus',
  5: 'TamperDetected',
  6: 'DoorMalFunction',
}

const parkStatusType = {
  offline: 'ModulockerAlive',
  bridgeOffline: 'BridgeAlive',
  networkInstability: 'NetworkIssue',
  acOut: 'PowerOutage',
  batteryNotDetected: 'BatteryStatus',
  tamperBreached: 'TamperDetected',
  failedToOpen: 'DoorMalFunction',
}

const notificationsMqttData = () => {
  const { parkStatus, getParkStatus, loadingParkStatus } =
    useServicesGetParkStatus()

  const { data: statusData, setData: setStatusData } = useParkStatusContext()

  const pkStatusInfo = useMemo(() => parkStatus, [parkStatus])

  const { theme } = useTheme()

  const buildStoreData = (values: any[]) => {
    const dataToStore = values
      ?.map(
        ({
          dataType,
          dataValue,
        }: {
          dataType: keyof typeof parkStatusType
          dataValue: any
        }): ParkStatusItem | null => {
          if (!parkStatusType[dataType]) return null

          const affectedCount =
            dataValue?.total ?? dataValue?.value ?? dataValue?.totalEvents
          const totalDevices = dataValue?.totalModulockers

          return {
            type: parkStatusType[dataType],
            timestamp: dayjs().format(),
            sumary: {
              affectedCount,
              totalDevices,
              deviceIds: undefined,
            },
            details: undefined,
          }
        },
      )
      .filter((item): item is ParkStatusItem => Boolean(item))

    setStatusData(dataToStore)
  }

  useEffect(() => {
    if (pkStatusInfo?.length) {
      buildStoreData(pkStatusInfo)
    }
  }, [pkStatusInfo])

  useMqttTopic(PARK_STATUS_TOPIC, (rawMessage) => {
    let message: any
    try {
      message = JSON.parse(rawMessage)
    } catch (error) {
      console.error('Erro ao processar notificação de parkstatus:', error)
      return
    }

    const list: any[] = [...statusData]
    const indexItem = list?.findIndex(
      (box) =>
        box?.type ===
        notificationType[message?.type as keyof typeof notificationType],
    )
    const notification = {
      type: notificationType[message?.type as keyof typeof notificationType],
      timestamp: dayjs().format(),
      sumary: {
        affectedCount: message?.summary?.affectedCount,
        totalDevices: message?.summary?.totalDevices,
        deviceIds: undefined,
      },
      details: undefined,
    }

    if (message?.type === 'parkStatus') {
      getParkStatus()
      return
    }

    if (indexItem > -1) {
      list.splice(indexItem, 1)
      setStatusData([...list, notification])
      return
    }

    if (indexItem === -1) {
      setStatusData([...list, notification])
      return
    }
  })

  const getData = (id: string) =>
    statusData?.filter((box) => box?.type === id)[0] ?? {}

  const system = useMemo(() => {
    const data: { dataType: string; dataValue: any } | undefined =
      pkStatusInfo?.filter(({ dataType }) => dataType === 'system')[0]

    return data
  }, [pkStatusInfo])

  const partners = useMemo(() => {
    const data: { dataType: string; dataValue: any } | undefined =
      pkStatusInfo?.filter(({ dataType }) => dataType === 'partners')[0]

    return data
  }, [pkStatusInfo])

  const modulockers = useMemo(() => {
    const data: { dataType: string; dataValue: any } | undefined =
      pkStatusInfo?.filter(({ dataType }) => dataType === 'modulockers')[0]

    return data
  }, [pkStatusInfo])

  const offline = useMemo(() => {
    const id = 'ModulockerAlive'
    const data = getData(id)

    return {
      dataType: id,
      dataValue: {
        totalEvents: data?.sumary?.affectedCount,
        totalModulockers: data?.sumary?.totalDevices,
      },
    }
  }, [statusData])

  const telnetFailed = useMemo(() => {
    const data: { dataType: string; dataValue: any } | undefined =
      pkStatusInfo?.filter(({ dataType }) => dataType === 'telnetFailed')[0]

    return data
  }, [pkStatusInfo])

  const networkInstability = useMemo(() => {
    const id = 'NetworkIssue'
    const data = getData(id)

    return {
      dataType: id,
      dataValue: data?.sumary?.affectedCount,
    }
  }, [statusData])

  const acOut = useMemo(() => {
    const id = 'PowerOutage'
    const data = getData(id)

    return {
      dataType: id,
      dataValue: {
        totalEvents: data?.sumary?.affectedCount,
        totalModulockers: data?.sumary?.totalDevices,
      },
    }
  }, [statusData])

  const batteryNotDetected = useMemo(() => {
    const id = 'BatteryStatus'
    const data = getData(id)

    return {
      dataType: id,
      dataValue: {
        totalEvents: data?.sumary?.affectedCount,
        totalModulockers: data?.sumary?.totalDevices,
      },
    }
  }, [statusData])

  const lowBattery = useMemo(() => {
    const data: { dataType: string; dataValue: any } | undefined =
      pkStatusInfo?.filter(({ dataType }) => dataType === 'lowBattery')[0]

    return data
  }, [pkStatusInfo])

  const bridgeOffline = useMemo(() => {
    const id = 'BridgeAlive'
    const data = getData(id)

    return {
      dataType: id,
      dataValue: data?.sumary?.affectedCount,
    }
  }, [statusData])

  const driverOffline = useMemo(() => {
    const data: { dataType: string; dataValue: any } | undefined =
      pkStatusInfo?.filter(({ dataType }) => dataType === 'driverOffline')[0]

    return data
  }, [pkStatusInfo])

  const failedToOpen = useMemo(() => {
    const id = 'DoorMalFunction'
    const data = getData(id)

    return {
      dataType: id,
      dataValue: {
        totalEvents: data?.sumary?.affectedCount,
        totalModulockers: data?.sumary?.totalDevices,
      },
    }
  }, [statusData])

  const outOfService = useMemo(() => {
    const data: { dataType: string; dataValue: any } | undefined =
      pkStatusInfo?.filter(({ dataType }) => dataType === 'outOfService')[0]

    return data
  }, [pkStatusInfo])

  const tamperBreached = useMemo(() => {
    const id = 'TamperDetected'
    const data = getData(id)

    return {
      dataType: id,
      dataValue: {
        totalEvents: data?.sumary?.affectedCount,
        totalModulockers: data?.sumary?.totalDevices,
      },
    }
  }, [statusData])

  const boxBreached = useMemo(() => {
    const data: { dataType: string; dataValue: any } | undefined =
      pkStatusInfo?.filter(({ dataType }) => dataType === 'boxBreached')[0]

    return data
  }, [pkStatusInfo])

  const handleIconColor = (value: any) =>
    Number(value) > 0 ? theme.text.error : theme.text.success

  const loading = useMemo(() => loadingParkStatus, [loadingParkStatus])
  return {
    loading,
    system,
    partners,
    modulockers,
    offline,
    telnetFailed,
    networkInstability,
    acOut,
    batteryNotDetected,
    lowBattery,
    bridgeOffline,
    driverOffline,
    failedToOpen,
    outOfService,
    tamperBreached,
    boxBreached,
    handleIconColor,
    getParkStatus,
  }
}

export { notificationsMqttData }
