export const heroPortrait = {
  media: '(max-width: 630px)',
  srcSet: '/images/hero-portrait-480.webp 480w, /images/hero-small.webp 760w',
  sizes: '(min-width: 520px) and (orientation: landscape) and (max-height: 480px) 44vw, 90vw',
}

export const heroPortraitAvif = {
  ...heroPortrait,
  type: 'image/avif',
  srcSet: '/images/hero-portrait-480.avif 480w, /images/hero-portrait-760.avif 760w',
}

export const heroLandscape = {
  media: '(width > 630px)',
  srcSet: '/images/hero-landscape-768.webp 768w, /images/hero-landscape-1152.webp 1152w, /images/hero.webp 1536w',
  sizes: '(max-width: 820px) 44vw, (max-width: 1024px) and (pointer: coarse) 44vw, 80vw',
}
