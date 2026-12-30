
export default {
  namespaced: true, // 开启模块命名空间
  state: {},
  mutations: {
    setDic(state, param) {
      state[param.dicName] = param.dicData;
    },
    // 对字典请求Promise进行缓存，防止封装组件多实例情况下重复请求(使用请求对象hash作为缓存key)
    setDicPromise(state, param) {
      state[param.reqHash] = param.dicPromise;
      // Promise只缓存60秒
      setTimeout(() => {
        state[param.reqHash] = null;
      }, 60000);
    },
  },
}
