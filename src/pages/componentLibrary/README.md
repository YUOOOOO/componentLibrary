# 通用组件展示页

入口：`index.vue`。目录：`catalog.js`。

## 组织方式

每个示例单独放在 `entries/<组件目录>/`：

- `index.vue`：普通 Vue 模板编写组件说明、参数表、事件说明和调用示例。
- `BasicDemo.vue`：直接引用 `src/components` 中生产组件的运行示例。
- 已有的 `index.md` / `api.md` 仅保留为历史参考，不参与页面构建。

新增目录后在 `catalog.js` 登记同名 `id`。主页面按目录懒加载 `index.vue`，不需要另加静态 import。页面不依赖 Markdown loader 或自定义源码 loader；展开代码展示完整的 `BasicDemo.vue`，包含模板、状态和事件处理。修改示例时需同步更新入口中的代码字符串和参数说明。

`FilterView` 提供 tabs/form 两种模式及五种组合场景，字段名称使用原组件的 `fieldName`。`SearchInput` 未发现业务页面使用，已排除展示；FilterView 快捷搜索插槽使用 Element UI 输入框。

## 已接入的 22 个组件

| 分类 | 独立目录 |
| --- | --- |
| 筛选与表单 | filter-view、kpi-project-filter、leaf-module-cascader、module-cascader-form、select-disable-echo、quarter、cc-organization |
| 文件 | paste-upload-file、upload-file |
| 弹窗与抽屉 | project-dialog、kpi-drawer、pmis-drawer-layout、limit-tip-dialog |
| 布局与信息 | kpi-card、pmis-collapsible-section、pmis-review-floating-panel、timeline-template、cc-milestone、milestone-template、process-flow-chart |
| 表格工具 | table-column、vxe-custom-column-export |

## 数据与安全边界

- 季度、禁用项回显、项目和叶子模块筛选保留 `filter-view` 及其原筛选插槽。
- 真实接口由原组件调用：项目搜索、项目模块树、组织架构。需已有登录与数据权限；没有登录时不伪造接口结果。
- 叶子模块必须先选真实项目。不向接口传假项目 ID。
- 表格、流程图、里程碑使用说明中明确标识的本地示例数据。
- 文件示例只保存在浏览器本地。导出示例仅回显列配置。筛选同时展示 form/tabs；tabs 的保存、另存为使用原组件真实逻辑，需要登录和后端支持，演示初始化不会自动触发保存或删除。
- 不修改生产组件、`src/framework` 或全局样式。仅展示页外围控制滚动；不通过 deep 样式重新设计原组件。

## 不是无上下文通用控件的组件

`src/components` 还包含绑定真实记录和操作权限的业务组合：`audit-dialog`、`gateReview`、`technical-review-drawer`、`work-item-form`、`drawer-tabs`、`BatchRelease`、`BatchReleaseDialog`、`NoticeForm`、`ProjectDetailTemplate`、`tabs-view-extend`，以及这些组件的内部表单。它们不能仅凭空对象/假 ID 等价地独立运行。本页未把其业务提交、审批、发布等操作伪装成可用示例，也未声称覆盖这些业务流程。

`layout` / `layout-old` 为原应用布局，不参与本项目。需要的 `cc-*` 组件、插件和样式已复制为独立项目内的源码快照，并由本项目入口注册；不修改原 PMIS 框架。

## 验证注意

模板编译与 ESLint 不代替真实登录环境中的接口联调和视觉验收。整仓构建若被其他文件阻断，不应为了展示页顺手修改无关业务代码。
