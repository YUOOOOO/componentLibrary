import { Message } from 'element-ui'
/**
 * 获取年
 * @param {*} timestamp
 */
export function getYear (timestamp) {
  const s = new Date(timestamp)
  return s.getFullYear()
}

/**
 * 获取月
 * @param {*} timestamp
 */
export function getMonths (timestamp) {
  const s = new Date(timestamp)
  const m = s.getMonth() + 1
  return m > 9 ? m : '0' + m
}

/**
 * 获取日期
 * @param {*} timestamp
 */
export function getDate (timestamp) {
  const s = new Date(timestamp)
  const d = s.getDate()
  return d > 9 ? d : '0' + d
}

/**
* 获取 两个时间的差值
* @param {*} start
* @param {*} end
* @returns
*/
export function getDuration (start, end = Date.now()) {
  if (!start || !end) return ''
  if (typeof start === 'string' && /[-:]/.test(start)) {
    start = new Date(start).getTime()
  }
  if (typeof end === 'string' && /[-:]/.test(end)) {
    end = new Date(end).getTime()
  }
  const dis = Math.floor((end - start) / 1000)
  const isBigThanZero = dis > 0
  const disAbs = Math.abs(dis)
  const d = Math.floor(disAbs / (3600 * 24))
  const h = Math.floor((disAbs - 3600 * 24 * d) / 3600)
  const m = Math.floor((disAbs - (d * 24 + h) * 3600) / 60)
  const s = Math.floor(disAbs % 60)
  const ss = s > 9 ? s : `0${s}`
  const mm = m > 9 ? m : `0${m}`
  const hh = h > 9 ? h : `0${h}`
  if (d) {
    return `${isBigThanZero ? '' : '-'}${d}天${hh}时${mm}分${ss}秒`
  } else if (hh && hh !== '00') {
    return `${isBigThanZero ? '' : '-'}${hh}时${mm}分${ss}秒`
  } else if (mm && mm !== '00') {
    return `${isBigThanZero ? '' : '-'}${mm}分${ss}秒`
  } else {
    return `${isBigThanZero ? '' : '-'}${ss}秒`
  }
}

/**
* 获取 两个时间的月差值
* @param {*} start
* @param {*} end
* @returns
*/
export function getMonthDuration (start, end) {
  const startYear = start.split("-")[0]
  const endYear = end.split("-")[0]
  const startMonth = start.split("-")[1]
  const endMonth = end.split("-")[1]
  const startSum = startYear + startMonth
  const endSum = endYear + endMonth
  if (startSum > endSum) {
    return (startYear - endYear) * 12 + (startMonth - endMonth)
  } else if (startSum < endSum) {
    return (endYear - startYear) * 12 + (endMonth - startMonth)
  } else {
    return 0
  }
}

/**
* 获取 两个时间的周/天差值
* @param {*} start
* @param {*} end
* @returns
*/
export function getDayWeeksDuration(start, end, type = 'day') {
  const startTime = new Date(Date.parse(start.replace(/-/g, "/"))).getTime()
  const endTime = new Date(Date.parse(end.replace(/-/g, "/"))).getTime()
  const result = Math.abs((startTime - endTime)) / (1000 * 60 * 60 * 24)
  if (type == 'day') {
    return result
  }
  if (type == 'week') {
    return Math.ceil(result / 7)
  }
}

/**
 * 时间戳转换字符串
 * @param {*} time
 * @param {*} format
 * @returns
 */
export function formateTime (time, format = 'YYYY-MM-DD hh:mm:ss') {
  const d = time instanceof Date ? time : new Date(time || 0);
  const YYYY = d.getFullYear()
  const MMM = d.getMonth() + 1
  const MM = MMM > 9 ? MMM : '0' + MMM
  const DDD = d.getDate()
  const DD = DDD > 9 ? DDD : '0' + DDD
  const hhh = d.getHours()
  const hh = hhh > 9 ? hhh : '0' + hhh
  const mmm = d.getMinutes()
  const mm = mmm > 9 ? mmm : '0' + mmm
  const sss = d.getSeconds()
  const ss = sss > 9 ? sss : '0' + sss
  const res = format.replace(/YYYY/g, YYYY)
    .replace(/MM/g, MM)
    .replace(/DD/g, DD)
    .replace(/hh/g, hh)
    .replace(/mm/g, mm)
    .replace(/ss/g, ss)
  return res
}

/**
 * 秒转成字符串
 * @param { seconds:秒, lang:显示格式 }
 * @returns { '5天10时5分26秒' }
 */
export function translateSeconds (seconds, lang = 'ch') {
  const d = Math.floor(seconds / (3600 * 24))
  const h = Math.floor((seconds - 3600 * 24 * d) / 3600)
  const m = Math.floor((seconds - (d * 24 + h) * 3600) / 60)
  const s = Math.floor(seconds % 60)
  const ss = s > 9 ? s : `0${s}`
  const mm = m > 9 ? m : `0${m}`
  const hh = h > 9 ? h : `0${h}`
  if (d) {
    if (lang == 'ch') {
      return `${d}天${hh}时${mm}分${ss}秒`
    } else {
      return `${d}d${hh}h${mm}′${ss}″`
    }
  } else if (hh && hh !== '00') {
    if (lang == 'ch') {
      return `${hh}时${mm}分${ss}秒`
    } else {
      return `${hh}h ${mm}′${ss}″`
    }
  } else {
    if (lang == 'ch') {
      return `${mm}分${ss}秒`
    } else {
      return `${mm}′${ss}″`
    }
  }
}

/**
 * 获取指定两个月份之间的 间隔月份
 * @param { start:开始时间, end:结束时间 }
 * @returns ['2022-01', ...]
 */
export function getMonthIntervalItem(start, end) {
  if (typeof start === 'string') {
    const reg = /^\d{4}-(0?[1-9]|1[0-2])$/g
    if (!reg.test(start)) {
      Message.error({ message: `${start}时间格式错误` })
      return false
    }
  }
  if (typeof end === 'string') {
    const reg = /^\d{4}-(0?[1-9]|1[0-2])$/g
    if (!reg.test(end)) {
      Message.error({ message: `${end}时间格式错误` })
      return false
    }
  }
  let startTime = new Date(start)
  const endTime = new Date(end)
  const storeMonths = []
  // 当 开始时间小于结束时间的时候进入循环
  while (startTime <= endTime) {
    // 月份需要加1
    const getMonth = startTime.getMonth() + 1
    const getYear = startTime.getFullYear()

    const setMonths = `${getYear}-` + (getMonth >= 10 ? `${getMonth}` : `0${getMonth}`)
    storeMonths.push(setMonths)
    /**
     * 重新设置开始时间
     * 使用setFullYear() 方法会自动将时间累加 返回的是时间戳格式
     * 使用 new Date() 将时间重新设置为标准时间
     */
    startTime = new Date(startTime.setFullYear(getYear, getMonth))
  }
  return storeMonths
}
