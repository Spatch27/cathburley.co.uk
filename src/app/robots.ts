import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/admin/', '/api/', '/checkout/'],
    },
    sitemap: 'https://cathburley.co.uk/sitemap.xml',
  }
}
