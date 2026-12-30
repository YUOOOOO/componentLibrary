import { get } from '@frame/utils/http.js'

/**
 * 判断是否ie浏览器
 * @returns
 */
export function isIE () {
  const userAgent = navigator.userAgent
  return userAgent.indexOf('compatible') > -1 && userAgent.indexOf('MSIE') > -1
}

/**
 * 防抖函数
 * @param {*} fn
 * @param {*} t
 * @returns
 */
export const debounce = (fn, delay = 300) => {
  let timer
  return function () {
    const args = arguments
    clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
      clearTimeout(timer)
      timer = null
    }, delay)
  }
}

/**
 * 节流函数
 * @param {*} fn
 * @param {*} t
 * @returns
 */
export const throttle = (fn, t = 300) => {
  let last, timer
  return function () {
    const args = arguments
    const now = Date.now()
    if (last && now - last < t) {
      clearTimeout(timer)
      timer = setTimeout(() => {
        fn.apply(this, args)
        last = now
      }, t)
    } else {
      fn.apply(this, args)
      last = now
    }
  }
}
/**
 * 跳转
 * @param {*} path
 * @param {*} query
 */
export function goToNav (path, query = {}) {
  return this.$router.push({ path, query })
}
/**
 * 查询区县，街道，社区
 * @param {*} data
 * @param {*} list
 * @param {*} path
 * @returns
 */
export function findArea (data, list = [], path = []) {
  for (let i = 0; i < list.length; i++) {
    const tmpPath = path.concat()
    tmpPath.push(list[i].childrenList || [])
    if (data === list[i].areaCode) {
      return tmpPath[tmpPath.length - 1]
    }
    if (list[i].childrenList) {
      const findRes = findArea(data, list[i].childrenList, tmpPath)
      if (findRes) {
        return findRes
      }
    }
  }
}

/**
 * 距离
 * @param {*} dis
 * @returns
 */
export function formateDistance (dis) {
  if (dis > 1000) {
    return (dis / 1000).toFixed(2) + ' Km'
  } else {
    return dis + 'm'
  }
}

/**
 * 非空判断
 * @param {*} val
 * @returns
 */
export const isNull = (val) => {
  return val === null || val === '' || val === undefined
}

/**
 * 动态加载 js Api
 * @param {*} src
 * @returns
 */
export function loadScriptApi (src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.type = 'text/javascript'
    script.onerror = (err) => {
      reject(err)
    }
    script.onload = () => {
      resolve(true)
    }
    document.head.appendChild(script)
  })
}

/**
 * 字典-动态取dicKey/dicValue值
 * @param {*} dicKey
 */
export function formatterGetDicValue(data = [], row) {
  if (data.length) {
    const dicData = data.find(x => x.dicValue == row)
    return dicData ? dicData.dicKey : ''
  }
}

/**
 * 获取字典数据
 * @param {*} dicKey
 */
export function getDictsDataList(name, url, row) {
  if (!name) {
    this.$warning('字典名称不能为空')
    return false
  }
  return get(url || this.$consts.AXIOS_DICTS_NORMAL, { name: name }, row)
}

/**
 * 滚动至指定元素位置
 * @param [name] [元素class/id]
 * @param [behavior] [滚动行为]
 * @param [block] [垂直方向对齐方式]
 * @param [inline] [水平方向对齐方式]
 * @return {}
 */
export function scrollToPositionDom(name, behavior = 'smooth', block = 'nearest', inline = 'nearest') {
  const scrollViewArray = Array.from(document.querySelectorAll(name)) || []
  if (scrollViewArray.length === 1) {
    scrollViewArray[0].scrollIntoView(
      {
        behavior: behavior,
        block: block,
        inline: inline
      }
    )
  } else if (scrollViewArray.length > 1) {
    this.$warning('存在多个相同元素，请使用唯一标识符元素')
    return false
  } else {
    this.$warning('未找到指定元素')
    return false
  }
}

/**
 * 生成不重复的随机字符串（数字 + 小写字母）
 * @param { number } len 生成位数
 * @returns { string } 数字+小写字母随机串
 */
const generatedRandomCodes = new Set()
export function getUniqueRandomStr(len = 3) {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyz'
  let result

  // 循环生成，直到拿到一个从未生成过的
  do {
    result = '';
    for (let i = 0; i < len; i++) {
      const index = Math.floor(Math.random() * chars.length)
      result += chars[index]
    }
  } while (generatedRandomCodes.has(result)) // 如果重复就重新生成

  // 存入缓存，保证下次不会重复
  generatedRandomCodes.add(result)
  return result
}
