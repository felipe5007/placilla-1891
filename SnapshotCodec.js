// LZW on UTF-8. Codes fit in a single non-surrogate UTF-16 word.
// Reset dictionaries at the same point without a reserved control token.
export function encodeSnapshot(data) {
  const raw = new TextEncoder().encode(JSON.stringify(data))
  let table = new Map(),
    next = 256,
    prefix = raw[0],
    out = 'P81|'
  for (let i = 1; i < raw.length; i++) {
    const b = raw[i],
      key = prefix * 256 + b,
      v = table.get(key)
    if (v !== undefined) {
      prefix = v
      continue
    }
    out += String.fromCharCode(prefix + 32)
    if (next === 32768) {
      table.clear()
      next = 256
    } else table.set(key, next++)
    prefix = b
  }
  return out + String.fromCharCode(prefix + 32)
}
export function decodeSnapshot(s) {
  if (!s?.startsWith('P81|')) return JSON.parse(s)
  let dict = Array.from({ length: 256 }, (_, i) => String.fromCharCode(i)),
    previous = '',
    output = ''
  for (let i = 4; i < s.length; i++) {
    if (dict.length === 32768) {
      dict.length = 256
      previous = ''
    }
    let code = s.charCodeAt(i) - 32
    let entry =
      code === dict.length && previous ? previous + previous[0] : dict[code]
    if (!entry || output.length > 32000000) throw Error('Archivo inválido')
    output += entry
    if (previous) dict.push(previous + entry[0])
    previous = entry
  }
  const bytes = new Uint8Array(output.length)
  for (let i = 0; i < bytes.length; i++) bytes[i] = output.charCodeAt(i)
  return JSON.parse(new TextDecoder().decode(bytes))
}
