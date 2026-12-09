import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { drawProduct, makeTexture, loadPreview } from '../productArt'

/** Textures for every product, created once and shared by ribbon, grid and sphere. Disposed on unmount. */
export function useProductAssets(products, compact) {
  const { gl } = useThree()
  const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy())
  const [w, h] = compact ? [768, 480] : [1024, 640]
  const assets = useMemo(() => products.map((p, i) => {
    let cover
    const canvas = drawProduct(p, i, 'cover', w, h, () => { if (cover) cover.needsUpdate = true })
    cover = makeTexture(canvas, aniso)
    const blueprint = makeTexture(drawProduct(p, i, 'blueprint', w, h), aniso)
    return { cover, blueprint, preview: null }
  }), [products, w, h, aniso])

  // approved preview image (when supplied) replaces the blueprint face on hover
  useEffect(() => {
    let dead = false
    products.forEach((p, i) => loadPreview(p, aniso).then((t) => { if (t && !dead) assets[i].preview = t }))
    return () => { dead = true }
  }, [products, assets, aniso])

  useEffect(() => () => assets.forEach((a) => { a.cover.dispose(); a.blueprint.dispose(); if (a.preview) a.preview.dispose() }), [assets])
  return assets
}
