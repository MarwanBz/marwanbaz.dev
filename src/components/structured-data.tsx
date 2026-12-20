import { profileData } from '@/data'
import { SITE_URL, absoluteUrl } from '@/lib/site'

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Marwan Baz',
      alternateName: 'Marwan Bazghifan',
      jobTitle: profileData.title,
      url: SITE_URL,
      image: absoluteUrl(profileData.imageUrl),
      email: profileData.email,
      sameAs: [
        profileData.githubUrl,
        profileData.linkedinUrl,
        profileData.twitterUrl,
      ],
      knowsAbout: profileData.skills,
      description:
        'Web developer and techie who loves working with computers and software. Builds web apps with React, Next.js, and TypeScript.',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Marwan Baz',
      description:
        'Personal site of Marwan Baz — web dev, techie, and builder. Projects, writing, and notes on software.',
      url: SITE_URL,
      inLanguage: 'en',
      publisher: { '@id': `${SITE_URL}/#person` },
    },
  ],
}

export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema),
      }}
    />
  )
}
