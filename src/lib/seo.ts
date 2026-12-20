import type { Metadata } from 'next'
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

  return {
    ...baseMetadata,
    title,
    description,
    openGraph: {
      ...baseMetadata.openGraph,
      title,
      description,
      url,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: title }] : [],
    },
    twitter: {
      ...baseMetadata.twitter,
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
    alternates: {
      canonical: url,
    },
  }
}
