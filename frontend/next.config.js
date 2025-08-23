/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // Настройки для сетевого доступа
  experimental: {
    // Разрешаем доступ с других устройств
    serverComponentsExternalPackages: [],
  },
  // Настройки сервера
  serverRuntimeConfig: {
    // Разрешаем доступ с любого IP
    hostname: '0.0.0.0',
  },
}

module.exports = nextConfig
