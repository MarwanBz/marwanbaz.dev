import type { Metadata } from 'next'
import { OG_IMAGE_ALT, OG_IMAGE_PATH, OG_IMAGE_SIZE } from './og'
import { SITE_URL } from './site'

export const baseMetadata = {
  title: {
    default: 'Marwan Baz | Web Dev & Techie',
    template: '%s | Marwan Baz'
  },
  description: 'I am Marwan, a web dev and techie who loves to work with computers and software. I build web apps with React, Next.js, and TypeScript.',
  keywords: ['Web Developer', 'Techie', 'React', 'Next.js', 'TypeScript', 'Web Development', 'Portfolio', 'Software'],
  authors: [{ name: 'Marwan Baz', url: SITE_URL }],
  creator: 'Marwan Baz',
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Marwan Baz Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@marwanbz_',
  },
}

export function createPageMetadata(config: {
  title: string
  description: string
  path?: string
  ogImage?: string
}): Metadata {
  const { title, description, path, ogImage } = config
  const url = path ? `${SITE_URL}${path}` : SITE_URL
  const image = ogImage ?? OG_IMAGE_PATH
  const imageAlt = ogImage ? title : OG_IMAGE_ALT

  return {
    ...baseMetadata,
    title,
    description,
    openGraph: {
      ...baseMetadata.openGraph,
      title,
      description,
      url,
      images: [{ url: image, ...OG_IMAGE_SIZE, alt: imageAlt }],
    },
    twitter: {
      ...baseMetadata.twitter,
      title,
      description,
      images: [image],
    },
    alternates: {
      canonical: url,
    },
  }
}
