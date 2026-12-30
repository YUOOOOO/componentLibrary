const path = require('path')
module.exports = {
  publicPath: './',
  lintOnSave: false,
  // 别名限定在独立项目内部，保留原有示例的导入方式。
  chainWebpack(config) {
    config.resolve.alias.set('@', path.resolve(__dirname, 'src')).set('@frame', path.resolve(__dirname, 'src/framework/src'))
    config.plugins.delete('prefetch')
    config.plugin('html').tap(args => { args[0].title = 'PMIS 组件库'; return args })
  },
  css: { loaderOptions: { scss: { prependData: '@use "@/framework/src/assets/styles/common.scss";', sassOptions: { silenceDeprecations: ['legacy-js-api'] } } } },
  devServer: { port: 3011, proxy: process.env.VUE_APP_API_PROXY_TARGET ? { '/api': { target: process.env.VUE_APP_API_PROXY_TARGET, changeOrigin: true } } : undefined }
}
