import { useEffect, useRef } from 'react'
export default function Builder() {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current!
    let disposed = false
    let cleanup: (() => void) | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        import('./work-forest.js').then(({ mount }) => {
          if (!disposed) cleanup = mount(el)
        })
      },
      { rootMargin: '500px' },
    )
    observer.observe(el)
    return () => {
      disposed = true
      observer.disconnect()
      cleanup?.()
    }
  }, [])
  return <div className="workForest" ref={host} />
}
