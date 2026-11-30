import { useLayoutEffect } from 'react'
import App from '../App.jsx'

export default function SplashReady() {
  useLayoutEffect(() => {
    const splash = document.getElementById('app-splash')
    if (!splash) return

    const removeSplash = () => {
      splash.remove()
      document.documentElement.classList.remove('splash-visible')
    }

    const onFadeComplete = (event) => {
      if (event.target === splash && event.propertyName === 'opacity') {
        splash.removeEventListener('transitionend', onFadeComplete)
        removeSplash()
      }
    }

    splash.addEventListener('transitionend', onFadeComplete)
    requestAnimationFrame(() => splash.classList.add('is-leaving'))

    // Reduced motion removes the transition, so clean up on the next frame.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      requestAnimationFrame(removeSplash)
    }

    return () => splash.removeEventListener('transitionend', onFadeComplete)
  }, [])

  return <App />
}
