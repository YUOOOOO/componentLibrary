import Vue from 'vue'
import Vuex from 'vuex'
import sys from './sys'
import tabs from './tabs'
import dic from './dic'
Vue.use(Vuex)

export const storeConfig = {
  modules: {
    sys,
    tabs,
    dic
  },
  state: {
    ops: {
      scrollPanel: {
        scrollingX: true
      },
      rail: {
        keepShow: false
      },
      bar: {
        background: '#7f7f7f',
        opacity: 0.3,
        showDelay: 500,
        onlyShowBarOnScroll: false
      }
    }
  }
}

export default new Vuex.Store(storeConfig)
