import { formateTime } from '../utils/time'

export default {
  install(Vue) {
    Vue.filter('whenNull', (v, replacement) => (v || v === 0) ? v : replacement)
    Vue.filter('trimSeconds', (t) => t && t.length > 16 ? t.substr(0, 16) : t)
    Vue.filter('formatTs', (ts, format) => formateTime(ts, format))
  }
}
