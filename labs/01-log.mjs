export let requestCount = 0

// The course server returns the build's history in order, oldest row first.
export function startPolling(onLine, onError, url = 'http://127.0.0.1:4173/history?task=A') {
  const controller = new AbortController()
  let lastId = 0
  let timer

  function stop() {
    clearTimeout(timer)
    controller.abort()
  }

  async function poll() {
    try {
      requestCount += 1
      const response = await fetch(url, { signal: controller.signal })
      if (!response.ok) throw new Error('查询日志失败，HTTP ' + response.status)
      const rows = await response.json()
      for (const row of rows) {
        if (controller.signal.aborted) return
        if (row.id > lastId) {
          lastId = row.id
          onLine(row.text)
        }
      }
      if (!controller.signal.aborted) timer = setTimeout(poll, 1000)
    } catch (error) {
      if (!controller.signal.aborted) {
        stop()
        onError(error)
      }
    }
  }

  timer = setTimeout(poll, 0)
  return stop
}
