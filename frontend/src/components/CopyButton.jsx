import { useState } from 'react'
import { copyText } from '../utils'

export default function CopyButton({ text, label = 'Copy', className = 'btn btn-secondary btn-sm' }) {
  const [state, setState] = useState('idle') // idle | copied | failed

  async function handleClick() {
    setState((await copyText(text)) ? 'copied' : 'failed')
    setTimeout(() => setState('idle'), 1500)
  }

  return (
    <button type="button" onClick={handleClick} className={className}>
      {state === 'copied' ? 'Copied!' : state === 'failed' ? 'Copy failed' : label}
    </button>
  )
}
