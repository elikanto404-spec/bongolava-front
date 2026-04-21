/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    '3000-firebase-bgjobs-1775643512654.cluster-64pjnskmlbaxowh5lzq6i7v4ra.cloudworkstations.dev',
    // Utilisation d'un wildcard pour couvrir tous les sous-domaines
    '*.cloudworkstations.dev'
  ],

  devIndicators: {
    appData: false,
  },

  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      console.error("❌ NEXT_PUBLIC_API_URL manquante");
      return [];
    }
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;