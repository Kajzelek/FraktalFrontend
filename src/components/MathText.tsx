import { useEffect, useMemo, useState } from 'react'

type Katex = typeof import('katex').default

// KaTeX jest duży, więc ładujemy go dopiero wtedy, gdy na stronie pojawia się wzór.
let katexPromise: Promise<Katex> | null = null

function loadKatex() {
  katexPromise ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([module]) => module.default)
  return katexPromise
}

type MathTextProps = {
  text: string | null | undefined
  as?: 'p' | 'div' | 'span'
  className?: string
}

type Segment = { type: 'text'; value: string } | { type: 'math'; value: string; display: boolean }

// $$...$$ i \[...\] to wzór w osobnej linii, $...$ i \(...\) to wzór w tekście. \$ to zwykły znak dolara.
const MATH_PATTERN = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<!\\)\$([^$\n]+?)(?<!\\)\$/g

export function parseMath(text: string): Segment[] {
  const segments: Segment[] = []
  let lastIndex = 0

  for (const match of text.matchAll(MATH_PATTERN)) {
    const index = match.index ?? 0

    if (index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, index) })
    }

    const [, displayDollar, displayBracket, inlineParen, inlineDollar] = match
    const display = displayDollar !== undefined || displayBracket !== undefined
    segments.push({
      type: 'math',
      value: (displayDollar ?? displayBracket ?? inlineParen ?? inlineDollar ?? '').trim(),
      display,
    })
    lastIndex = index + match[0].length
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) })
  }

  // Wzór w osobnej linii i tak zaczyna nowy wiersz, więc zbędne entery wokół niego tylko robią dziurę.
  return segments.map((segment, index) => {
    if (segment.type !== 'text') {
      return segment
    }

    let value = segment.value.replace(/\\\$/g, '$')
    const previous = segments[index - 1]
    const next = segments[index + 1]

    if (previous?.type === 'math' && previous.display) {
      value = value.replace(/^[ \t]*\n/, '')
    }

    if (next?.type === 'math' && next.display) {
      value = value.replace(/\n[ \t]*$/, '')
    }

    return { ...segment, value }
  })
}

export function MathText({ text, as: Tag = 'p', className }: MathTextProps) {
  const segments = useMemo(() => parseMath(text ?? ''), [text])
  const hasMath = segments.some((segment) => segment.type === 'math')
  const [katex, setKatex] = useState<Katex | null>(null)

  useEffect(() => {
    if (!hasMath || katex) {
      return
    }

    let cancelled = false
    void loadKatex().then((loaded) => {
      if (!cancelled) {
        setKatex(() => loaded)
      }
    })

    return () => {
      cancelled = true
    }
  }, [hasMath, katex])

  if (!text) {
    return null
  }

  return (
    <Tag className={className ? `math-text ${className}` : 'math-text'}>
      {segments.map((segment, index) =>
        segment.type === 'text' ? (
          <span key={index}>{segment.value}</span>
        ) : !katex ? (
          <span key={index} className="math-pending">
            {segment.value}
          </span>
        ) : (
          <span
            key={index}
            className={segment.display ? 'math-display' : 'math-inline'}
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(segment.value, {
                displayMode: segment.display,
                throwOnError: false,
                output: 'htmlAndMathml',
              }),
            }}
          />
        ),
      )}
    </Tag>
  )
}
