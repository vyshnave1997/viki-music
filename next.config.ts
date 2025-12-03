/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'lh3.googleusercontent.com',
      'creativecommons.org',
      'usercontent.jamendo.com',
      'res.cloudinary.com',
      'i1.sndcdn.com',
      'c.saavncdn.com'
    ],
  },
  experimental: {
    serverActions: true,
  },
}

module.exports = nextConfig