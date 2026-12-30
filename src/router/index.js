import Vue from 'vue'
import VueRouter from 'vue-router'
Vue.use(VueRouter)
// 组件库不加载 PMIS 菜单或业务路由，登录失效时保留当前示例并明确提示。
const router = new VueRouter({ mode: 'hash', routes: [] })
router.beforeEach((to, from, next) => {
  if (to.path === '/login') {
    Vue.prototype.$error('登录已失效，请在当前站点完成真实后端认证后重试。')
    next(false)
  } else next()
})
export default router
