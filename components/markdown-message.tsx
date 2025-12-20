import React from 'react'

interface MarkdownMessageProps {
  content: string
  className?: string
}

/**
 * Simple markdown renderer for chat messages
 * Handles: **bold**, lists, paragraphs, code blocks
 */
export function MarkdownMessage({ content, className = '' }: MarkdownMessageProps) {
  const renderContent = (text: string) => {
    const lines = text.split('\n')
    const elements: React.ReactNode[] = []
    let i = 0

    while (i < lines.length) {
      const line = lines[i]

      // Headers
      if (line.startsWith('**') && line.endsWith('**')) {
        const headerText = line.replace(/\*\*/g, '')
        elements.push(
          <h3 key={i} className="font-semibold text-base mb-2 mt-3 first:mt-0">
            {headerText}
          </h3>
        )
        i++
        continue
      }

      // Bold inline text
      if (line.includes('**')) {
        const parts = line.split(/(\*\*.*?\*\*)/)
        elements.push(
          <p key={i} className="mb-2 leading-relaxed">
            {parts.map((part, idx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={idx} className="font-semibold">
                    {part.replace(/\*\*/g, '')}
                  </strong>
                )
              }
              return <span key={idx}>{part}</span>
            })}
          </p>
        )
        i++
        continue
      }

      // Bullet points
      if (line.trim().startsWith('*') || line.trim().startsWith('-')) {
        const listItems: string[] = []
        while (i < lines.length && (lines[i].trim().startsWith('*') || lines[i].trim().startsWith('-'))) {
          listItems.push(lines[i].replace(/^[\s*-]+/, '').trim())
          i++
        }
        elements.push(
          <ul key={`list-${i}`} className="list-disc list-inside mb-3 space-y-1 ml-2">
            {listItems.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        )
        continue
      }

      // Numbered lists
      if (/^\d+\./.test(line.trim())) {
        const listItems: string[] = []
        while (i < lines.length && /^\d+\./.test(lines[i].trim())) {
          listItems.push(lines[i].replace(/^\d+\.\s*/, '').trim())
          i++
        }
        elements.push(
          <ol key={`list-${i}`} className="list-decimal list-inside mb-3 space-y-1 ml-2">
            {listItems.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ol>
        )
        continue
      }

      // Code blocks
      if (line.trim().startsWith('```')) {
        const codeLines: string[] = []
        i++ // Skip opening ```
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i])
          i++
        }
        i++ // Skip closing ```
        elements.push(
          <pre key={`code-${i}`} className="bg-muted/50 p-3 rounded-lg mb-3 overflow-x-auto">
            <code className="text-xs">{codeLines.join('\n')}</code>
          </pre>
        )
        continue
      }

      // Empty lines
      if (line.trim() === '') {
        i++
        continue
      }

      // Regular paragraphs
      elements.push(
        <p key={i} className="mb-2 leading-relaxed">
          {line}
        </p>
      )
      i++
    }

    return elements
  }

  return (
    <div className={`text-sm ${className}`}>
      {renderContent(content)}
    </div>
  )
}
