import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Inscrições encerradas: links antigos da ficha levam à página do projeto.
  redirects() {
    return [
      {
        source: "/inscricao/mulheres-que-transformam",
        destination: "/projetos#mulheres-que-transformam",
        permanent: false,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
