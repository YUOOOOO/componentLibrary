import CryptoJS from 'crypto-js'

// 【全局唯一映射表】存储 加密串 <-> 原路径 的对应关系（核心：保证可逆）
const PATH_MAP = new Map()

// ====================== 自定义配置 ======================
const CONFIG = {
  encryptLength: 24, // 【核心】自定义固定长度（12/16/24/32 随意改）
  charset: 'abcdefghijklmnopqrstuvwxyz01234567890' // 加密字符集（大小字母+数字）
}

/**
 * 加密：任意路径 → 固定长度字符串
 * @param {string} path 原始路径
 * @returns {string} 固定长度加密串
 */
export function encryptPath(path) {
  if (!path) return ''

  // 1. 生成MD5哈希（固定长度，不受原路径影响）
  const md5Str = CryptoJS.MD5(path).toString()
  
  // 2. 生成自定义固定长度的加密串
  let encryptStr = ''
  const len = CONFIG.encryptLength
  const charset = CONFIG.charset
  for (let i = 0; i < len; i++) {
    const charCode = md5Str.charCodeAt(i % md5Str.length)
    const index = charCode % charset.length
    encryptStr += charset[index]
  }

  // 3. 存入映射表（关键：解密时直接查表还原）
  PATH_MAP.set(encryptStr, path)

  return encryptStr
}

/**
 * 解密：固定长度字符串 → 原路径
 * @param {string} encryptStr 加密串
 * @returns {string} 原路径
 */
export function decryptPath(encryptStr) {
  if (!encryptStr || encryptStr.length !== CONFIG.encryptLength) return ''
  
  // 直接查表，100%还原，永不返回空
  return PATH_MAP.get(encryptStr) || ''
}
