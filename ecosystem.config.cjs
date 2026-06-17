module.exports = {
  apps: [
    {
      name: 'bingo',
      script: 'server/dist/index.js',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        CLIENT_ORIGIN: 'http://localhost:3001',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
        // Set to your live domain, e.g. https://bingo.example.com
        CLIENT_ORIGIN: 'https://your-domain.com',
      },
    },
  ],
};
