## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | String / Number / Array | - | 选中值，支持 v-model；多选时为数组 |
| `options` | Array | [] | 选项数组 |
| `disabled` | Boolean | false | 是否禁用 |
| `placeholder` | String | 请选择 | 占位文本 |
| `clearable` | Boolean | false | 是否显示清空按钮 |
| `filterable` | Boolean | false | 是否可搜索 |
| `multiple` | Boolean | false | 是否多选 |
| `labelKey` | String | label | 选项对象的标签字段名 |
| `valueKey` | String | value | 选项对象的值字段名 |
| `showSelectAll` | Boolean | false | 多选时是否显示全选复选框 |

## Events

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `change` | value | 选中值变化时触发 |

## options 数组项结构

```js
{
  label: '选项名称',  // 或使用 labelKey 指定的字段
  value: '选项值',    // 或使用 valueKey 指定的字段
  disabled: true,    // 或 enable: false 或 status: 0
}
```

## 注意事项

- 禁用项会灰显，不可重新选择，但已选中的禁用项仍会正常回显
- 自动识别 `disabled`、`enable`、`status` 字段判断禁用状态
- 多选模式下，`showSelectAll` 开启时会在选项顶部显示全选复选框
- 全选仅对未禁用的选项生效
- 支持 Element UI 的 el-select 原生属性透传
