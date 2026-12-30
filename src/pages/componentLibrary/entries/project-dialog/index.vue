<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>ProjectDialog 通用弹窗</h1>
        <p>用于展示表单和确认操作的通用弹窗，支持自定义标题、底部按钮、拖动及最大化。演示采用全屏遮罩，并由父页面处理关闭与确认。</p>
        <code>src/components/Dialog.vue</code>
      </header>

      <section id="demo" class="component-doc__panel">
        <h2>Demo 演示</h2>
        <basic-demo />
      </section>

      <section id="params" class="component-doc__panel">
        <h2>参数说明</h2>
        <div class="component-doc__table">
          <table>
            <thead>
              <tr>
                <th>参数</th>
                <th>类型</th>
                <th>必填</th>
                <th>默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>title</td>
                <td>String</td>
                <td>否</td>
                <td>"提示"</td>
                <td>弹窗标题</td>
              </tr>
              <tr>
                <td>top</td>
                <td>String</td>
                <td>否</td>
                <td>"3vh"</td>
                <td>顶部距离</td>
              </tr>
              <tr>
                <td>partial</td>
                <td>Boolean</td>
                <td>否</td>
                <td>true</td>
                <td>false:全屏 true:区域</td>
              </tr>
              <tr>
                <td>appendToSelector</td>
                <td>String</td>
                <td>否</td>
                <td>""</td>
                <td>追加到指定选择器</td>
              </tr>
              <tr>
                <td>showMaxButton</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>是否显示最大化按钮</td>
              </tr>
              <tr>
                <td>fixedWidth</td>
                <td>[String, Number]</td>
                <td>否</td>
                <td>0</td>
                <td>固定宽度</td>
              </tr>
              <tr>
                <td>fitWidth</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>适应宽度</td>
              </tr>
              <tr>
                <td>fixedScreen</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>固定屏幕</td>
              </tr>
              <tr>
                <td>partFullScreen</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>局部全屏</td>
              </tr>
              <tr>
                <td>loadFinish</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>是否加载完成</td>
              </tr>
              <tr>
                <td>buttons</td>
                <td>Array</td>
                <td>否</td>
                <td>[{}]</td>
                <td>按钮配置数组</td>
              </tr>
              <tr>
                <td>showButtons</td>
                <td>Boolean</td>
                <td>否</td>
                <td>true</td>
                <td>是否展示按钮</td>
              </tr>
              <tr>
                <td>buttonLoading</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>主按钮是否加载中</td>
              </tr>
              <tr>
                <td>cancelButtonText</td>
                <td>String</td>
                <td>否</td>
                <td>"取 消"</td>
                <td>取消按钮文本</td>
              </tr>
              <tr>
                <td>confirmButtonText</td>
                <td>String</td>
                <td>否</td>
                <td>"提 交"</td>
                <td>确认按钮文本</td>
              </tr>
              <tr>
                <td>page</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>页面化</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="events" class="component-doc__panel">
        <h2>事件</h2>
        <div class="component-doc__table">
          <table>
            <thead>
              <tr>
                <th>事件名</th>
                <th>说明</th>
                <th>回调参数</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>close</td>
                <td>关闭弹窗</td>
                <td>-</td>
              </tr>
              <tr>
                <td>submit</td>
                <td>提交表单</td>
                <td>-</td>
              </tr>
              <tr>
                <td>open</td>
                <td>打开弹窗</td>
                <td>-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="slots" class="component-doc__panel">
        <h2>插槽</h2>
        <div class="component-doc__table">
          <table>
            <thead>
              <tr>
                <th>插槽名</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>cc-dialog-header</td>
                <td>头部内容</td>
              </tr>
              <tr>
                <td>default</td>
                <td>主体内容</td>
              </tr>
              <tr>
                <td>cc-dialog-footer</td>
                <td>底部内容</td>
              </tr>
              <tr>
                <td>buttons</td>
                <td>按钮区域</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="usage" class="component-doc__panel">
        <h2>显隐、遮罩与按钮用法</h2>
        <p>visible 通过 $attrs 传给 el-dialog。取消和右上角关闭只触发 close，父页面必须将显示状态设为 false。原组件不触发 update:visible，不能只依赖 visible.sync。</p>
        <p>partial 默认 true，为局部弹窗，遮罩依赖业务布局监听事件；本演示传 false，使用全屏遮罩并挂载到 body。showMaxButton 只有 partial=false 时生效。</p>
        <p>内置提交触发 submit，不自动校验、提交接口或关闭；父页面负责处理。本例只记录本地提示。</p>
        <p>buttons 默认 [{}] 显示内置取消/提交。传 [] 不显示默认按钮；自定义数组每项支持 text、click（函数）、color、size、loading、disabled、show、udid。show=false 隐藏该按钮。</p>
        <p>fixedWidth 接收正数或数字字符串，单位 px，不应传百分比或带 px 的字符串；未设置时内容宽度默认 1000px。</p>
        <p>fitWidth、fixedScreen 的高度计算由 loadFinish 变化触发，并读取父页面 dialog-part-scroll ref。需要这些能力时，必须提供相应内容容器，不能只设置参数。</p>
        <p>default 插槽为内容，cc-dialog-header 为标题，cc-dialog-footer 为底部补充内容，buttons 为按钮区。showButtons=false 时按钮区及其插槽一并隐藏。</p>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#params">参数说明</a>
      <a href="#events">事件</a>
      <a href="#usage">显隐、遮罩与按钮用法</a>
      <a href="#slots">插槽</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryProjectDialogDemo',
  components: { BasicDemo }
}
</script>

<style scoped lang="scss">
.component-doc { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.component-doc__content { min-width: 0; }
.component-doc__toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; max-height: calc(100vh - 40px); overflow-y: auto; }
.component-doc__toc h4 { margin: 0 0 12px; font-size: 14px; }
.component-doc__toc a { display: block; padding: 6px 0; color: #606266; font-size: 13px; text-decoration: none; line-height: 1.6; }
.component-doc__toc a:hover { color: #0c50a5; }
.component-doc__panel { padding: 24px; margin-bottom: 20px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; scroll-margin-top: 20px; }
.component-doc h1 { margin: 0 0 16px; font-size: 24px; }
.component-doc h2 { margin: 0 0 20px; font-size: 18px; }
.component-doc p { font-size: 14px; line-height: 1.9; color: #606266; }
.component-doc code { padding: 2px 6px; background: #f6f8fa; border: 1px solid #ebeef5; border-radius: 3px; font-size: 13px; }
.component-doc__table { overflow-x: auto; }
.component-doc table { width: 100%; min-width: 760px; border-collapse: collapse; font-size: 13px; line-height: 1.9; }
.component-doc th, .component-doc td { border: 1px solid #ebeef5; padding: 12px 14px; vertical-align: top; text-align: left; white-space: pre-line; overflow-wrap: anywhere; }
.component-doc th { background: #f5f7fa; }
.component-doc td:first-child { font-family: monospace; color: #0c50a5; }
@media (max-width: 1024px) {
  .component-doc { grid-template-columns: 1fr; }
  .component-doc__toc { position: static; max-height: none; order: -1; }
}
@media (max-width: 768px) { .component-doc__panel { padding: 16px; } }
</style>
