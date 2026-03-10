'use client'

import { PrismLight as SyntaxHighlighterLib } from 'react-syntax-highlighter'
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx'
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript'
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python'
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css'
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql'
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash'
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

SyntaxHighlighterLib.registerLanguage('tsx', tsx)
SyntaxHighlighterLib.registerLanguage('typescript', typescript)
SyntaxHighlighterLib.registerLanguage('python', python)
SyntaxHighlighterLib.registerLanguage('css', css)
SyntaxHighlighterLib.registerLanguage('sql', sql)
SyntaxHighlighterLib.registerLanguage('bash', bash)
SyntaxHighlighterLib.registerLanguage('json', json)

interface Props {
  code: string
  language: string
  previewLines?: number
}

export function SyntaxHighlighter({ code, language, previewLines }: Props) {
  // Try to map our display names to prism languages
  const langMap: Record<string, string> = {
    'react': 'tsx',
    'node.js': 'typescript',
    'tailwind': 'css',
  }

  const mappedLang = langMap[language.toLowerCase()] || language.toLowerCase()

  const displayCode = previewLines 
    ? code.split('\n').slice(0, previewLines).join('\n')
    : code

  return (
    <SyntaxHighlighterLib
      language={mappedLang}
      style={vscDarkPlus}
      customStyle={{
        margin: 0,
        padding: 0,
        background: 'transparent',
        fontSize: '12px',
        lineHeight: '1.5',
      }}
      showLineNumbers
      lineNumberStyle={{ minWidth: '2.5em', paddingRight: '1em', color: '#6e7681', textAlign: 'right' }}
      wrapLines
    >
      {displayCode}
    </SyntaxHighlighterLib>
  )
}
