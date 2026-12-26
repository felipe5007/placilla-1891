export function createEvents() {
  let subscribers = new Map()
  function on(type, fn) {
    if (!subscribers.has(type)) subscribers.set(type, new Set())
    const bucket = subscribers.get(type)
    bucket.add(fn)
    return () => bucket.delete(fn)
  }
  function emit(type, payload) {
    subscribers.get(type)?.forEach((handler) => handler(payload))
  }
  return { on, emit }
}
