/* eslint-disable @typescript-eslint/no-explicit-any */

export default function debounce(
  callback: (...args: any) => void,
  delay = Number(process.env.DEBOUNCE_TIME) || 500
) {
  let timer: NodeJS.Timeout
  return (...args: any) => {
    if (timer) clearTimeout(timer)

    timer = setTimeout(() => {
      callback(...args)
    }, delay)
  }
}
