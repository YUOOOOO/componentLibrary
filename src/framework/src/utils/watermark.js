const watermark = {}
// 默认参数
const fill = {
  style: '#004BFF', // 水印颜色
  rotate: -20, // 水印旋转角度
  x: 285, // 水印的x坐标
  y: 100, // 水印的y坐标
  maxWidth: 200, // 水印的宽度(折行用)
  lineHeight: 20, // 水印的行高
  newline: false // 是否折行
}
const setWatermark = (
  text, // 水印内容
  sourceBody, // 添加水印的元素, 不传就是body
  width = 285, // 水印的宽度
  height = 100, // 水印的高度
  size = '15px', // 水印的字体 大小
  family = 'Vedana') => {
  const id =
    Math.random() * 10000 +
    '-' +
    Math.random() * 10000 +
    '/' +
    Math.random() * 10000

  if (document.getElementById(id) !== null) {
    document.body.removeChild(document.getElementById(id))
  }

  const can = document.createElement('canvas')
  can.width = width // 设置水印之间的左右间距
  can.height = height // 设置水印之间的上下间距

  const cans = can.getContext('2d')
  cans.rotate((Number(fill.rotate) * Math.PI) / 180)
  cans.font = size + ' ' + family
  cans.fillStyle = fill.style
  cans.textAlign = 'left'
  cans.textBaseline = 'Middle'
  cans.fillText(text, fill.x || (can.width / 20), fill.y || can.height)

  const waterDiv = document.createElement('div')
  waterDiv.id = id
  waterDiv.className = 'watermarkClass'
  waterDiv.style.pointerEvents = 'none'
  waterDiv.style.fontWeight = '100'
  waterDiv.style.background =
    'url(' + can.toDataURL('image/png') + ') left top repeat'
  if (sourceBody) {
    sourceBody.style.position = 'relative'
    waterDiv.style.fontFamily = 'lighter'
    waterDiv.style.width = '100%'
    waterDiv.style.height = '100%'
    waterDiv.style.position = 'absolute'
    waterDiv.style.top = '0'
    waterDiv.style.left = '0'
    waterDiv.style.opacity = '0.2'
    waterDiv.style.zIndex = '100000'
    sourceBody.appendChild(waterDiv)
  } else {
    waterDiv.style.opacity = '0.2'
    waterDiv.style.top = '3px'
    waterDiv.style.left = '0px'
    waterDiv.style.position = 'fixed'
    waterDiv.style.zIndex = '100000'
    waterDiv.style.width = document.documentElement.clientWidth + 'px'
    waterDiv.style.height = document.documentElement.clientHeight + 'px'
    document.body.appendChild(waterDiv)
  }

  if (fill.newline) {
    autoWrapFillText(cans, text, fill.x || can.width, fill.y || can.height, fill.maxWidth, fill.lineHeight)
  }

  return id
}

/**
 * Canvas文本自动换行核心函数
 * @param {CanvasRenderingContext2D} ctx - Canvas上下文
 * @param {string} text - 要绘制的文本
 * @param {number} x - 起始x坐标
 * @param {number} y - 起始y坐标
 * @param {number} maxWidth - 单行最大宽度
 * @param {number} lineHeight - 行高
 */
function autoWrapFillText(ctx, text, x, y, maxWidth, lineHeight) {
  if (!ctx || !text) return;

  // 步骤1：处理手动换行符\n，拆分成初始行数组
  const initialLines = text.split('\n');
  const finalLines = []; // 存储最终需要绘制的所有行

  // 步骤2：遍历初始行，处理超出maxWidth的行，逐字符拆分
  initialLines.forEach(line => {
    // 若当前行宽度小于等于maxWidth，直接加入最终数组
    if (ctx.measureText(line).width <= maxWidth) {
      finalLines.push(line);
      return;
    }

    // 若当前行宽度超出maxWidth，逐字符拆分
    let currentStr = ''; // 存储当前正在拼接的子串
    for (let i = 0; i < line.length; i++) {
      const char = line.charAt(i);
      // 拼接当前字符后，判断宽度是否超出maxWidth
      const tempStr = currentStr + char;
      const tempWidth = ctx.measureText(tempStr).width;

      if (tempWidth > maxWidth) {
        // 超出则将当前拼接的子串（未加当前字符）加入最终数组
        finalLines.push(currentStr);
        // 重置当前子串，开始拼接新的子串
        currentStr = char;
      } else {
        // 未超出则继续拼接
        currentStr = tempStr;
      }
    }

    // 循环结束后，将最后剩余的子串加入最终数组
    if (currentStr) {
      finalLines.push(currentStr);
    }
  });

  // 步骤3：遍历最终行数组，逐行绘制文本
  finalLines.forEach((line, index) => {
    // 每行的y坐标 = 初始y坐标 + 索引 * 行高
    const lineY = y + index * lineHeight;
    ctx.fillText(line, x, lineY);
  });
}

/**
 *  该方法只允许调用一次
 *  @param {string} text - 水印内容
 *  @param {string} sourceBody - 添加水印的元素, 不传就是body
 *  @param {string}
 * */
watermark.set = (text, sourceBody, width, height, size, family, objFill) => {
  const domArr = Array.from(document.getElementsByClassName('watermarkClass'))
  for (let i = 0; i < domArr.length; i++) {
    const element = domArr[i]
    // element.parentNode.removeChild(element);
    element.remove()
  }
  if (text === '') {
    return
  }

  setWatermark(text, sourceBody, width, height, size, family, Object.assign(fill, objFill))
  // let id = setWatermark(text, sourceBody);
  // setInterval(() => {
  //   if (document.getElementById(id) === null) {
  //     id = setWatermark(text, sourceBody);
  //   }
  // }, 2000);
  // window.onresize = () => {
  //   setWatermark(text, sourceBody);
  // };
}

export default watermark
