import { useEffect, useRef, useState } from 'react'

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    area.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

interface CopyButtonProps {
  text: string
  label?: string
  onStatus?: (message: string) => void
}

export function CopyButton({ text, label = 'Copy to clipboard', onStatus }: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function handleClick() {
    const ok = await writeClipboard(text)
    if (ok) {
      setState('copied')
      onStatus?.('Copied to clipboard.')
    } else {
      setState('failed')
      onStatus?.('Copy failed. Select the prompt text and copy it manually with Ctrl+C (Cmd+C on Mac).')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 2500)
  }

  return (
    <span className="copy-button-wrap">
      <button type="button" className="btn btn-primary" onClick={handleClick}>
        {state === 'copied' ? 'Copied ✓' : label}
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {state === 'copied' ? 'Copied to clipboard.' : state === 'failed' ? 'Copy failed.' : ''}
      </span>
    </span>
  )
}
