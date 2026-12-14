import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { photos, type Photo } from './content'

const bundledPhotos = new Map([
  [photos.galleryRoom.src, [760, 504]],
  [photos.pour.src, [716, 535]],
  [photos.powderedPastries.src, [760, 504]],
  [photos.sharedCoffee.src, [760, 504]],
  [photos.espresso.src, [760, 504]],
  [photos.room.src, [716, 535]],
  [photos.pastry.src, [716, 535]],
])

export function GalleryImage({ photo, sizes, lightbox = false, onUnavailable }: {
  photo: Photo; sizes?: string; lightbox?: boolean; onUnavailable?: () => void
}) {
  const [failed, setFailed] = useState(false)
  const dimensions = bundledPhotos.get(photo.src)
  const [width, height] = dimensions ?? [760, 504]
  const name = photo.src.slice('/images/'.length, -'.webp'.length)
  const sources = dimensions && sizes ? `/images/gallery/${name}-360.webp 360w, ${photo.src} ${width}w` : undefined

  return <span className="gallery-image">
    {failed ? <span className="gallery-image-unavailable" role="img" aria-label={'Photograph unavailable: ' + photo.alt}>
      <ImageOff size={23} strokeWidth={1.35} aria-hidden="true" />
      <span aria-hidden="true">Photograph unavailable</span>
    </span> :
      <img src={photo.src} srcSet={sources} sizes={sources ? sizes : undefined} alt={photo.alt}
        width={width} height={height} loading={lightbox ? 'eager' : 'lazy'} decoding="async"
        data-reveal={lightbox ? undefined : 'image'} draggable={false} onError={() => {
          setFailed(true)
          onUnavailable?.()
        }} />}
  </span>
}
