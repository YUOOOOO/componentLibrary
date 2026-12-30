## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | String / Number | null | 选中的模块 ID，支持 v-model |
| `projectId` | String / Number | null | 项目 ID（必填），切换项目会重新加载模块树 |
| `disabled` | Boolean | false | 是否禁用 |
| `placeholder` | String | 请选择 | 占位文本 |
| `allowDisabled` | Boolean | false | 是否允许选择禁用项（查询筛选场景可设为 true，编辑场景保持 false） |

## Events

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `input` | value (String / Number / null) | 选中模块变化时触发，清空时传 null |
| `change` | value, selectedNode | 选中模块变化时触发，同时返回选中节点的完整信息 |

## selectedNode 对象结构

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `label` | String | 模块名称 |
| `value` | String / Number | 模块 ID |
| `statusDisabled` | Boolean | 是否禁用 |

## 注意事项

- 必须传入 `projectId` 才能加载模块树
- 只能选择叶子节点，非叶子节点不可选
- 禁用项会灰显，默认不可选，查询场景可通过 `allowDisabled` 允许
- 清空操作会触发 `@input(null)` 和 `@change(null, null)`
- `change` 事件同时返回模块 ID 和节点信息，业务页无需再次请求模块名称
