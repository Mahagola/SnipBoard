import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

// Prism knows HTML as "markup".
const ALIASES = { html: 'markup', text: 'text' }

/**
 * Shows code with syntax colours.
 * maxLines: only show the first N lines (used for previews in lists).
 */
export default function CodeBlock({ code, language = 'text', maxLines, lineNumbers = true }) {
  let shown = code
  let cut = false
  if (maxLines) {
    const lines = code.split('\n')
    if (lines.length > maxLines) {
      shown = lines.slice(0, maxLines).join('\n')
      cut = true
    }
  }

  return (
    <div className="relative overflow-hidden rounded-xl bg-[#282c34]">
      <SyntaxHighlighter
        language={ALIASES[language] ?? language}
        style={oneDark}
        showLineNumbers={lineNumbers}
        lineNumberStyle={{ minWidth: '2.5em', color: '#5c6370', userSelect: 'none' }}
        customStyle={{ margin: 0, padding: '1rem', background: 'transparent', fontSize: '0.85rem' }}
        codeTagProps={{ style: { fontFamily: 'var(--font-mono)', fontVariantLigatures: 'none' } }}
      >
        {shown}
      </SyntaxHighlighter>
      {cut && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#282c34] to-transparent" />
      )}
    </div>
  )
}
