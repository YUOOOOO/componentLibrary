
import axios from 'axios' // 引用axios
import message from './message'
import router from '../router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

const useLocaleTime = process.env.VUE_APP_USE_LOCALE_TIME === 'true';
// axios 配置
const service = axios.create({
  // 联调
  baseURL: process.env.VUE_APP_API_BASE_BASIC_URL,
  headers: {
    get: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
    post: { 'Content-Type': 'application/json;charset=utf-8' }
  },
  validateStatus() {
    return true
  }
})

service.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token') // Authorization;
    if (token) {
      config.headers.Authorization = 'Bearer ' + `${token}`
    }
    if (config.url ? config.url : ''.includes('import')) {
      config.headers.ContentType = 'multipart/form-data'
    }
    if (config.time || config.time === 0) {
      config.timeout = config.time
    } else {
      config.timeout = process.env.VUE_APP_API_HTTP_TIMEOUT
    }
    if (useLocaleTime) {
      // 检查 URL 时间参数
      if (config.params) {
        config.params = checkAndConvertUrlParams(config.params);
      }
      // 检查请求体时间参数
      if (config.data) {
        config.data = checkAndConvertRequestBody(config.data);
      }
    }
    NProgress.start()
    // console.log('config', config)
    return config
  },
  (error) => {
    // 错误抛到业务代码
    error.data = {}
    error.data.msg = '服务器异常，请联系管理员！'
    return Promise.resolve(error)
  }
)

service.interceptors.response.use(
  (response) => {
    // 'no-alert'标识符: 不需要弹窗
    const noAlert = response.config && response.config['no-alert']
    if (response.status === 401) {
      sessionStorage.removeItem('token')
      let currentFullPath = null
      const startsWithCheck = window.location.hash.startsWith('#/')
      if (startsWithCheck) {
        currentFullPath = window.location.hash.split('#')[1]
      } else {
        currentFullPath = window.location.hash
      }
      router.push({
        path: `/login?from=${process.env.VUE_APP_UAC_SOURCE_TYPE}&redirect=${encodeURIComponent(currentFullPath)}`
      })
      NProgress.done()
      return;
    } else if (response.status !== 200) {
      if (response.data.code !== 0 && !noAlert) {
        message.error(response.data.msg ? response.data.msg : '服务异常, 请联系管理员')
      }
      NProgress.done()
      return;
    } else if (response.status === 200) {
      if ((response.headers['content-type'] || '').toLowerCase().startsWith('application/json') && response.data.code !== 0 && !noAlert) {
        message.warning(response.data.msg)
      }
      if (useLocaleTime) {
        // 检查并转换响应数据的时间
        checkAndConvertResponseBody(response);
      }
    }
    NProgress.done()
    return response
  },
  (error) => {
    message.error(error.message)
    NProgress.done()
    return false
  }
)

// 转换为东八区时间的函数
function convertToUTC8Time(time) {
  if (!time) return time;
  const date = new Date(time);
  const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Shanghai'
  });
  return dateFormatter.format(date).replaceAll('/', '-');
}

// 东八区时间转换为本地的函数
function convertFromUTC8Time(time) {
  if (!time) return time;
  const date = new Date(time.replace(' ', 'T') + '+08:00');
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: tz
  });
  return dateFormatter.format(date).replaceAll('/', '-');
}

// 检查并转换 URL 参数中的日期时间
function checkAndConvertUrlParams(params) {
  if (!params) return params;
  const convertedParams = {};
  for (const key in params) {
    if (params[key] instanceof Date || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(params[key])) {
      convertedParams[key] = convertToUTC8Time(params[key]);
    } else {
      convertedParams[key] = params[key];
    }
  }
  return convertedParams;
}

// 检查并转换请求体中的日期时间
function checkAndConvertRequestBody(body) {
  if (!body) return body;
  if (body instanceof FormData) {
    // 如果是 FormData 类型，遍历每个字段进行转换
    const formData = new FormData();
    for (const [key, value] of body.entries()) {
      if (value instanceof Date || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(value)) {
        formData.append(key, convertToUTC8Time(value));
      } else {
        formData.append(key, value);
      }
    }
    return formData;
  } else if (typeof body === 'object') {
    // 如果是 JSON 类型，递归检查并转换
    const convertedBody = {};
    for (const key in body) {
      if (body[key] instanceof Date || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(body[key])) {
        convertedBody[key] = convertToUTC8Time(body[key]);
      } else if (typeof body[key] === 'object') {
        convertedBody[key] = checkAndConvertRequestBody(body[key]);
      } else {
        convertedBody[key] = body[key];
      }
    }
    return convertedBody;
  } else {
    // 如果是 URL-encoded 类型，假设是字符串形式的键值对
    const pairs = body.split('&');
    const convertedPairs = pairs.map(pair => {
      const [key, value] = pair.split('=');
      if (value instanceof Date || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(value)) {
        return `${key}=${convertToUTC8Time(value)}`;
      } else {
        return pair;
      }
    });
    return convertedPairs.join('&');
  }
}

// 检查并转换响应体中的日期时间
function checkAndConvertResponseBody(response) {
  // 检查响应体是否为 JSON 类型
  if (response.headers['content-type'] && response.headers['content-type'].includes('application/json')) {
    // 将响应体转换为 JSON 字符串
    const jsonString = JSON.stringify(response.data);
    // 使用正则表达式替换日期时间格式
    const convertedJsonString = jsonString.replace(
      /"(\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?)"/g,
      (match, p1) => `"${convertFromUTC8Time(p1)}"`
    );
    // 将转换后的 JSON 字符串解析回对象
    response.data = JSON.parse(convertedJsonString);
  }
}

/**
 * get 请求方法
 * @param url
 * @param params
 * @returns {Promise}
 */
export function get(url, params, timeout, alert = false) {
  return new Promise((resolve, reject) => {
    service
      .get(url, { params: params, time: timeout, 'no-alert': alert })
      .then((response) => {
        resolve(response.data)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

/**
 * 封装delete请求
 * @param url
 * @param data
 * @returns {Promise}
 */
export function delet(url, params, timeout, alert = false) {
  return new Promise((resolve, reject) => {
    service.delete(url, { params }, { time: timeout, 'no-alert': alert }, {}).then(
      (response) => {
        resolve(response.data)
      },
      (err) => {
        reject(err)
      }
    )
  })
}

export function deletJ(url, params, timeout, alert = false) {
  return new Promise((resolve, reject) => {
    service.delete(url, {
      data: params,
      headers: {
        'Content-Type': 'application/json',
      },
      time: timeout,
      'no-alert': alert
    }).then(
      (response) => {
        resolve(response.data)
      },
      (err) => {
        reject(err)
      }
    )
  })
}
/**
 * post 请求方法
 * @param url
 * @param data
 * @returns {Promise}
 */
export function post(url, data = {}, timeout, alert = false) {
  return new Promise((resolve, reject) => {
    service.post(url, data, { time: timeout, 'no-alert': alert }).then(
      (response) => {
        resolve(response.data)
      },
      (err) => {
        reject(err)
      }
    )
  })
}

/**
 * put 请求方法
 * @param url
 * @param data
 * @returns {Promise}
 */
export function put(url, data = {}, timeout, alert = false) {
  return new Promise((resolve, reject) => {
    service.put(url, data, { time: timeout, 'no-alert': alert }).then(
      (response) => {
        resolve(response.data)
      },
      (err) => {
        reject(err)
      }
    )
  })
}
/**
 * post 导出
 * @param url
 * @param data
 * @returns {Promise}
 */
export function ExportFilePost(url, data = {}, timeout, alert = false) {
  return service({
    method: 'post',
    url: url, // 请求地址
    data: data, // 参数
    time: timeout,
    'no-alert': alert,
    responseType: 'blob' // 表明返回服务器返回的数据类型
  })
}
/**
 * post 导出
 * @param url
 * @param data
 * @returns {Promise}
 */
export function ExportFileGet(url, data = {}, timeout, alert = false) {
  return service({
    method: 'get',
    url: url, // 请求地址
    data: data, // 参数
    time: timeout,
    'no-alert': alert,
    responseType: 'blob' // 表明返回服务器返回的数据类型
  })
}

/**
 * post 导出下载文件
 * @param url
 * @param data
 * @param type
 * @returns {Promise}
 */
export function downloadFile(res, name, type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
  const blob = new Blob([res], {
    type: type
  })
  if (window.navigator.msSaveOrOpenBlob) {
    // 兼容ie
    window.navigator.msSaveBlob(blob, name)
  } else {
    const downloadElement = document.createElement('a')
    const href = window.URL.createObjectURL(blob) // 创建下载的链接
    downloadElement.href = href
    downloadElement.download = name // 下载后文件名
    document.body.appendChild(downloadElement)
    // 此写法兼容火狐
    const evt = document.createEvent('MouseEvents')
    evt.initEvent('click', false, false)
    downloadElement.dispatchEvent(evt)

    document.body.removeChild(downloadElement)
  }
}

/**
 * 上传文件
 * @param {*} ops
 */
export function upload(ops) {
  if (typeof XMLHttpRequest === 'undefined') {
    return false
  }

  const defaultOps = {
    action: '',
    filename: 'Filedata',
    file: null,
    onProgress: () => { },
    onError: () => { },
    onSuccess: () => { }
  }

  ops = { ...defaultOps, ...ops }

  const xhr = new XMLHttpRequest()
  xhr.withCredentials = true

  if (xhr.upload) {
    xhr.upload.onprogress = (e) => {
      if (e.total > 0) {
        e.percent = e.loaded / e.total * 100
      }
      ops.onProgress(e)
    }
  }

  const formData = new FormData()

  if (ops.data) {
    Object.keys(ops.data).forEach(key => {
      formData.append(key, ops.data[key])
    })
  }
  if (ops.file && Array.isArray(ops.file)) {
    for (let i = 0; i < ops.file.length; i++) {
      formData.append(ops.filename, ops.file[i])
    }
  } else {
    formData.append(ops.filename, ops.file)
  }

  xhr.onerror = (e) => {
    ops.onError(e)
  }
  xhr.onload = () => {
    if (xhr.status < 200 || xhr.status >= 300) {
      return ops.onError((ops, xhr) => {
        let msg
        const { response, responseText } = xhr
        if (response) {
          msg = response.error || response
        } else if (responseText) {
          msg = responseText
        } else {
          msg = `fail to post ${ops.action} ${xhr.status}`
        }

        const err = new Error(msg)
        err.status = xhr.status
        err.method = 'post'
        err.url = ops.action
        return err
      })
    }

    ops.onSuccess(getXhrBody(xhr))
  }
  xhr.open('post', ops.action, true)
  xhr.setRequestHeader('Authorization', 'Bearer ' + sessionStorage.getItem('token'))
  xhr.send(formData)

  return xhr
}

/**
 * 获取 xhr 成功 后的 responseBody
 * @param {*} xhr
 */
const getXhrBody = (xhr) => {
  const { response, responseText } = xhr
  const text = responseText || response
  if (!text) {
    return text
  }
  try {
    return JSON.parse(text)
  } catch (e) {
    return text
  }
}
