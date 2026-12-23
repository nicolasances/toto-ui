/** @type {import('next').NextConfig} */
const nextConfig = {
    // Self-contained server for the Docker image (see Dockerfile).
    output: 'standalone',
    // The live examples are files of the toto-design package, outside this app.
    experimental: { externalDir: true },
}

export default nextConfig
