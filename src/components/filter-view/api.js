import { get, post, delet, put } from '@frame/utils/http.js'

export default {
  /**
   * 新建自定义视图
   * @param {*} data
   * @returns
   */
  addCustomView(data) {
    return post('/api/CustomView', data)
  },
  /**
   * 修改自定义视图
   * @param {*} data
   * @returns
   */
  editCustomView(data) {
    return put('/api/CustomView', data)
  },
  /**
  * 获取自定义视图列表
  * @param {*} data
  * @returns
  */
  getyCustomView(data) {
    return get('/api/users/me/customViews', data)
  },
  /**
   * 删除自定义视图
   * @param {*} data
   * @returns
   */
  deleteCustomView(id) {
    return delet('/api/CustomView/' + id)
  },
  /**
   * 获取视图详情
   * @param {*} data
   * @returns
   */
  getCustomViewDetail(id) {
    return get('/api/CustomView/' + id)
  },
}
