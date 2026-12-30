
/**
 * 用户姓名校验
 * @param {*} rule
 * @param {*} value
 * @param {*} cb
 */
function validateUserName(rule, value, cb) {
  const reg = /^[a-zA-Z0-9\u4e00-\u9fa5]+$/
  if (!value || !reg.test(value)) {
    cb(new Error('输入的用户姓名格式不对'))
  } else {
    cb()
  }
}

/**
 * 手机号码校验
 * @param {*} rule
 * @param {*} value
 * @param {*} cb
 */
function validatePhone(rule, value, cb) {
  const reg = /^[1][3,4,5,6,7,8,9][0-9]{9}$/;
  (!cb && value !== 0) || reg.test(value) ? cb()
    : cb(new Error('手机号码格式错误'))
}

/**
 * 校验规则
 * @param {*} rule
 * @param {*} value
 * @param {*} cb
 */
function validatePassWord1(rule, value, cb) {
  const reg = /^.*(?=.{8,})(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/
  reg.test(value)
    ? cb()
    : cb(new Error('仅支持数字、英文大小写字母组成且长度不低于8位的组合'));
}

function validatePassWord2(rule, value, cb) {
  const reg = /^.*(?=.{8,})(?=.*[_])(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/
  reg.test(value)
    ? cb()
    : cb(new Error('仅支持由英文大小写字母、数字以及下划线且长度不低于8位的组合'));
}
/**
 * 身份证校验
 * @param {*} rule
 * @param {*} value
 * @param {*} cb
 */
function validateIdCard(rule, value, cb) {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  if (!value) {
    return cb(new Error('请输入身份证号码'))
  } else {
    if ((!reg.test(value)) && value != '') {
      cb(new Error('请输入正确的身份证号码'));
    } else {
      cb();
    }
  }
}

/**
 * 邮箱校验
 * @param {*} rule
 * @param {*} value
 * @param {*} cb
 */
function validateEMail(rule, value, cb) {
  const reg = /^([a-zA-Z0-9]+[-_\\.]?)+@[a-zA-Z0-9]+\.[a-z]+$/;
  if (!value) {
    return cb(new Error('请输入邮箱'))
  } else {
    if (!reg.test(value)) {
      cb(new Error('请输入正确的邮箱'));
    } else {
      cb();
    }
  }
}
/**
 * 中文校验
 * @param {*} rule
 * @param {*} value
 * @param {*} cb
 */
function validateChina(rule, value, cb) {
  if (!value) {
    return cb(new Error('请输入中文'))
  }
  if (!/^[\u4e00-\u9fa5]+$/.test(value)) {
    cb(new Error('仅支持中文'))
  } else {
    cb()
  }
}

/**
 * 大小写字母校验
 * @param {*} rule
 * @param {*} value
 * @param {*} cb
 */
function validateLowerCase(rule, value, cb) {
  if (!value) {
    return cb(new Error('请输入小写字母'))
  }
  if (!/^[a-z]+$/.test(value)) {
    cb(new Error('仅支持小写字母'))
  } else {
    cb()
  }
}
function validateUpperCase(rule, value, cb) {
  if (!value) {
    return cb(new Error('请输入大写字母'))
  }
  if (!/^[A-Z]+$/.test(value)) {
    cb(new Error('仅支持大写字母'))
  } else {
    cb()
  }
}
function validateUpperLowerCase(rule, value, cb) {
  if (!value) {
    return cb(new Error('请输入大小写字母'))
  }
  if (!/^[A-Za-z]+$/.test(value)) {
    cb(new Error('仅支持大小写字母'))
  } else {
    cb()
  }
}

/**
 * 数字和小数校验
 * @param {*} rule
 * @param {*} value
 * @param {*} cb
 */
function validateNumber(rule, value, cb) {
  const reg = /^\d+$|^\d+[.]?\d+$/
  if (!value) {
    return cb(new Error('请输入值'))
  }
  if (!reg.test(value)) {
    cb(new Error('请输入数字'))
  } else {
    cb()
  }
}
export function validateNumberNo(value) {
  const reg = /^\d+$|^\d+[.]?\d+$/
  if (!reg.test(value)) {
    return 'number'
  } else {
    return null
  }
}
function validateNumberOnePoint(rule, value, cb) {
  const reg = /^\d+(\.\d{0,1})?$/
  if (!value) {
    return cb(new Error('请输入值'))
  }
  if (!reg.test(value)) {
    cb(new Error('最多一位小数'))
  } else {
    cb()
  }
}
function validateNumberTwoPoint(rule, value, cb) {
  const reg = /^\d+(\.\d{0,2})?$/
  if (!value) {
    return cb(new Error('请输入值'))
  }
  if (!reg.test(value)) {
    cb(new Error('最多两位小数'))
  } else {
    cb()
  }
}

const rules = {
  required: { required: true, message: "必填项不能为空", trigger: "submit" }
}

export default {
  rules,
  install(Vue) {
    Vue.prototype.$validateUserName = validateUserName;
    Vue.prototype.$validatePhone = validatePhone;
    Vue.prototype.$validatePassWord1 = validatePassWord1;
    Vue.prototype.$validatePassWord2 = validatePassWord2;
    Vue.prototype.$validateIdCard = validateIdCard;
    Vue.prototype.$validateEMail = validateEMail;
    Vue.prototype.$validateChina = validateChina;
    Vue.prototype.$validateLowerCase = validateLowerCase;
    Vue.prototype.$validateUpperCase = validateUpperCase;
    Vue.prototype.$validateUpperLowerCase = validateUpperLowerCase;
    Vue.prototype.$validateNumber = validateNumber;
    Vue.prototype.$validateNumberOnePoint = validateNumberOnePoint;
    Vue.prototype.$validateNumberTwoPoint = validateNumberTwoPoint;
    Vue.prototype.$v = {
      required: {
        required: true, message: "必填项不能为空", trigger: "submit"
      },
      email: {
        type: 'email', message: "无效的电子邮箱", trigger: "submit"
      },
      array: {
        type: 'array', required: true, message: '必填项不能为空', trigger: 'submit'
      },
      phone: {
        pattern: /^[1][3,4,5,6,7,8,9][0-9]{9}$/, message: "手机号码格式错误", trigger: "submit"
      },
      ID: {
        pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/, message: "无效的身份证号码", trigger: "submit"
      },
      chinese: {
        pattern: /^[\u4e00-\u9fa5]+$/, message: "只能输入中文", trigger: "submit"
      },
      alpha: {
        pattern: /^[A-Za-z]+$/, message: "只能输入大小写字母", trigger: "submit"
      },
      integer: {
        pattern: /^\d+$/, message: "只能输入整数数字", trigger: "submit"
      },
      number: {
        pattern: /^\d+(\.\d+)?$/, message: "只能输入数字", trigger: "submit"
      },
      float: {
        pattern: /^\d+\.\d+$/, message: "只能输入小数", trigger: "submit"
      },
      float1: {
        pattern: /^\d+\.\d{1}$/, message: "只能输入1位小数", trigger: "submit"
      },
      float2: {
        pattern: /^\d+\.\d{2}$/, message: "只能输入2位小数", trigger: "submit"
      },
      min(v) {
        return { min: v, message: `输入不能小于${v}`, trigger: "submit" }
      },
      max(v) {
        return { max: v, message: `输入不能大于${v}`, trigger: "submit" }
      },
      smin(v) {
        return { min: v, message: `输入长度不能小于${v}`, trigger: "submit" }
      },
      smax(v) {
        return { max: v, message: `输入长度不能大于${v}`, trigger: "submit" }
      },
      fn(func) {
        return { validator: func(), trigger: "submit" }
      }
    }
  }
};
