declare module '@novnc/novnc' {
  interface RFBOptions {
    wsProtocols?: string[]
  }

  export default class RFB extends EventTarget {
    constructor(target: HTMLElement, url: string, options?: RFBOptions)
    scaleViewport: boolean
    disconnect(): void
  }
}
