import { post } from './http.js';
import store from '../store/index.js'

/*
* 使用字典翻译list中的编码列
* @param {Array} list 待翻译的列表
* @param {Object Array} configs 翻译配置
*/
// 普通字典写入缓存，缓存生命周期跟随当前页面。表字典不缓存
// configs:[{
//   codeCol:"",// 编码列
//   dicName:"",// 字典名(普通字典/表字段)
//   textCol:""// 为null或空时直接将编码列的值替换为翻译文本，不为空时额外增加翻译后的文本列
// }]

// 使用示例：
// configs:[{
//     codeCol:"sex",
//     dicName:"dic_Sex"
//   },{
//     codeCol:"deptId",
//     dicName:"dic_Organization$Id",
//     textCol:"deptName"// 额外增加一个deptName列
//   },{
//     codeCol:"parentDeptId",
//     dicName:"dic_Organization$Id",
//     textCol:"parentDeptName"// 额外增加一个parentDeptName列
//   }]
// await columnTranslate(list, configs);
export async function columnTranslate(list, configs) {
  if (!list || list.length == 0) {
    return;
  }
  // 如果dicName相同的列合并请求
  const dicMap = new Map();// key为字典名，value为待翻译的值数组
  configs.forEach((cfg, idx) => {
    const codeArray = list.map(item => item[cfg.codeCol]);
    if (!dicMap.has(cfg.dicName)) {
      dicMap.set(cfg.dicName, { codes: [...new Set(codeArray)] })
    } else {
      const existsArray = dicMap.get(cfg.dicName).codes;
      dicMap.set(cfg.dicName, { codes: [...new Set(codeArray.concat(existsArray))] });// 去重并添加到字典
    }
  })
  const promiseArr = [];
  dicMap.forEach((value, key) => { // key字典名称、value为待翻译编码数组
    // 发起异步请求
    promiseArr.push(new Promise((resolve) => {
      if (key.indexOf('$') == -1) { // 普通字典
        // 普通字典判断缓存是否存在，存在则从缓存中替换
        const dicMap = store.state.dic['tb_translate_' + key];
        if (dicMap && dicMap.size > 0) {
          value.map = dicMap;
          resolve('success');
          return;
        }
        dictTranslate({ name: key, valList: null }).then(res => {
          value.map = new Map();
          res.body.forEach(item => {
            value.map.set(item.dicValue, item.dicKey);
          });
          store.commit("dic/setDic", { dicName: 'tb_translate_' + key, dicData: value.map });
          resolve('success');
        });
      } else { // 表字段-不缓存
        dictTranslate({ name: key, valList: value.codes }).then(res => {
          value.map = new Map();
          res.body.forEach(item => {
            value.map.set(item.dicValue, item.dicKey);
          });
          resolve('success');
        });
      }
    }));
  });
  // 所有字典取值完毕后执行翻译操作
  await Promise.all(promiseArr).then(() => {
    configs.forEach((cfg, idx) => {
      list.forEach(item => {
        if (cfg.textCol == null || cfg.textCol == '') {
          item[cfg.codeCol] = dicMap.get(cfg.dicName).map.get(item[cfg.codeCol]);
        } else {
          item[cfg.textCol] = dicMap.get(cfg.dicName).map.get(item[cfg.codeCol]);
        }
      });
    });
  });
}

/**
   * 字典翻译
   * @returns
   */
function dictTranslate (data) {
  return post('/api/DataDictionary/ListForTranslate', data)
}
