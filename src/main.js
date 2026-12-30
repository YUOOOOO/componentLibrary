import Vue from 'vue'
import './library.css'
import ElementUI from 'element-ui'
import VueScroll from 'vuescroll/dist/vuescroll-native'
import VueClipboard from 'vue-clipboard2'
import VxeUI from 'vxe-pc-ui'
import VxeTable from 'vxe-table'
import 'element-ui/lib/theme-chalk/index.css'
import 'vuescroll/dist/vuescroll.css'
import 'vxe-pc-ui/lib/style.css'
import 'vxe-table/lib/style.css'
import '@frame/assets/styles/global.scss'
import '@/assets/styles/custom.scss'
import '@/assets/styles/pmis-button.scss'
import store from '@frame/store'
import router from './router'
import Message from '@frame/utils/message'
import Dialog from '@frame/utils/dialog'
import Validate from '@frame/utils/validate'
import Extend from '@frame/extend'
import Filters from '@frame/filters'
import Drag from '@frame/directives/drag'
import CcDialog from '@frame/components/cc-dialog'
import CcMilestone from '@/components/cc-milestone'
import Library from './pages/componentLibrary/index.vue'
Vue.use(ElementUI, { size: 'mini' })
Vue.use(VueScroll)
Vue.use(VueClipboard)
Vue.use(VxeUI)
Vue.use(VxeTable)
Vue.use(Message)
Vue.use(Dialog)
Vue.use(Validate)
Vue.use(Extend)
Vue.use(Filters)
Vue.use(Drag)
Vue.component('cc-dialog', CcDialog)
Vue.component('cc-milestone', CcMilestone)
Vue.prototype.$eventBus = new Vue()
Vue.config.productionTip = false
new Vue({ router, store, render: h => h(Library) }).$mount('#app')
