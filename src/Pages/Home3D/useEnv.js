import { useEffect, useState, useCallback } from 'react'
import { S, emit } from './state'

const KEY = 'alphai-theme'

export function webglSupported() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch (e) { return false }
}

function computeMode() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || !webglSupported()) return { mode: 'static', reduced }
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const narrow = window.innerWidth < 1024
  const lowCpu = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2
  if (lowCpu) return { mode: 'static', reduced }
  return { mode: coarse || narrow ? 'compact' : 'full', reduced }
}

/** Theme: saved preference > OS preference. Applies data-theme to <html> while the home page is mounted. */
export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    let saved = null
    try { saved = localStorage.getItem(KEY) } catch (e) { /* storage blocked */ }
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })
  useEffect(() => {
    S.theme = theme
    document.documentElement.setAttribute('data-h3d-theme', theme)
    emit()
    return undefined
  }, [theme])
  useEffect(() => {
    // Public-URL-aware asset path for the mobile-bar logo swap (kept out of CSS so webpack doesn't bundle it)
    document.documentElement.style.setProperty('--h3d-logo-svg', `url('${process.env.PUBLIC_URL || ''}/logo/alphai-logo-2.svg')`)
    return () => {
      document.documentElement.removeAttribute('data-h3d-theme')
      document.documentElement.style.removeProperty('--h3d-logo-svg')
    }
  }, [])
  const setTheme = useCallback((t) => {
    setThemeState(t)
    try { localStorage.setItem(KEY, t) } catch (e) { /* ignore */ }
  }, [])
  // follow OS changes only while the user has no saved preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const on = () => {
      let saved = null
      try { saved = localStorage.getItem(KEY) } catch (e) { /* ignore */ }
      if (!saved) setThemeState(mq.matches ? 'light' : 'dark')
    }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return [theme, setTheme]
}

/** Rendering mode: full 3D (desktop) | compact 3D (tablet/mobile) | static (no WebGL / reduced motion / low-end). */
export function useMode() {
  const [env, setEnv] = useState(() => computeMode())
  useEffect(() => {
    let t
    const on = () => { clearTimeout(t); t = setTimeout(() => setEnv(computeMode()), 150) }
    window.addEventListener('resize', on)
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    mq.addEventListener('change', on)
    return () => { window.removeEventListener('resize', on); mq.removeEventListener('change', on); clearTimeout(t) }
  }, [])
  useEffect(() => { S.mode = env.mode }, [env.mode])
  return env
}
