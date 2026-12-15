export const heroPortrait = {
  media: '(max-width: 630px)',
  srcSet: '/images/editorial-hero-480.webp 480w, /images/editorial-hero-768.webp 768w',
  sizes: '(min-width: 520px) and (orientation: landscape) and (max-height: 480px) 44vw, 90vw',
}

export const heroPortraitAvif = {
  ...heroPortrait,
  type: 'image/avif',
  srcSet: '/images/editorial-hero-480.avif 480w, /images/editorial-hero-768.avif 768w',
}

export const heroLandscape = {
  media: '(width > 630px)',
  srcSet: '/images/editorial-hero-768.webp 768w, /images/editorial-hero-1152.webp 1152w, /images/editorial-hero-1536.webp 1536w',
  sizes: '(max-width: 820px) 47vw, 57vw',
}
