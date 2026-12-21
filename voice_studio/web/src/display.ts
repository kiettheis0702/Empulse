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
