// Display only. Editors, clipboard actions and requests need the original script.
export function displayScript(text?: string | null) {
  return (text ?? '')
    .replace(/<\/?[a-z][\w:-]*(?:\s[^<>]*)?\/?>/gi, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
}

export function joinMeta(...parts: (string | null | undefined)[]) {
  return parts
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(' · ')
}

export function displayVoice(name: string) {
  const prefix = name.match(/^\d{8,}(?:[-_]\d+)*/)?.[0]
  if (!prefix) return name
  const label = name.slice(prefix.length).replace(/^[\s·:_–—-]+/, '').replace(/^\((.*)\)$/, '$1')
  return label ? joinMeta(label, prefix) : name
}
