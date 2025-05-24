const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/homework',
    createProxyMiddleware({
      target: 'http://localhost:8080',  // 你的 Spring Boot 後端
      changeOrigin: true,
    })
  );
};