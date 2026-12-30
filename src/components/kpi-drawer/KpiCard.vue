<template>
  <section class="kpi-card">
    <div class="kpi-card__header">
      <div class="kpi-card__title">
        <slot name="title">
          <h4><span class="kpi-card__title-bar" aria-hidden="true"></span>{{ title }}</h4>
        </slot>
      </div>
      <div v-if="$slots.actions" class="kpi-card__actions">
        <slot name="actions" />
      </div>
    </div>
    <div class="kpi-card__body">
      <slot />
    </div>
  </section>
</template>

<script>
export default {
  name: 'KpiCard',
  props: {
    title: {
      type: String,
      default: ''
    }
  }
}
</script>

<style lang="scss" scoped>
.kpi-card {
  margin-top: 16px;
  border: 1px solid #d8dee8;
  border-radius: 4px;
  background: #ffffff;
  box-sizing: border-box;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 46px;
    padding: 0 12px;
    border-bottom: 1px solid #e5e9f0;
  }

  &__title {
    min-width: 0;

    h4 {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin: 0;
      color: #36414f;
      font-size: 16px;
      font-weight: 600;
    }
  }

  &__title-bar {
    display: inline-block;
    flex-shrink: 0;
    width: 4px;
    height: 16px;
    border-radius: 2px;
    background: #f59e0b;
  }

  &__actions {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  &__body {
    padding: 16px;
  }
}
</style>
