import { useLayoutEffect, useRef } from 'react'

export async function matchTitles(): Promise<string[]> {
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) return []
  try {
    const res = await fetch('/_profile/match.json')
    if (res.ok && res.headers.get('content-type')?.includes('application/json'))
      return await res.json()
  } catch {
    return []
  }
  return []
}

export default function MatchFrame({
  index,
  title,
}: {
  index: number
  title: string
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  useLayoutEffect(() => {
    const el = frame.current!
    function resize(e: MessageEvent) {
      if (e.source !== el.contentWindow || e.data?.kind !== 'match-size') return
      const h = e.data.height
      if (Number.isInteger(h) && h > 100 && h < 2400) {
        el.style.height = h + 'px'
        el.parentElement?.style.setProperty('--frame-height', h + 'px')
      }
    }
    window.addEventListener('message', resize)
    return () => window.removeEventListener('message', resize)
  }, [])
  return (
    <iframe
      ref={frame}
      title={title}
      className={'matchFrame frame' + index}
      sandbox="allow-scripts"
      loading={index ? 'lazy' : 'eager'}
      src={'/_profile/match-' + index + '.html'}
    />
  )
}
