import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Our Little Universe',
    short_name: 'Our Universe',
    description:
      'A little corner of the cosmos, made just for you. Explore four worlds, find hidden secrets among the stars, and say hello to 2027.',
    start_url: '/',
    display: 'standalone',
    background_color: '#080B20',
    theme_color: '#080B20',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  }
}
