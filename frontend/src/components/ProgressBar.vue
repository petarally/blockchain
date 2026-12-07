<script setup>
const props = defineProps({ value: Number, max: Number })
const percent = () => Math.min(100, Math.round((props.value / props.max) * 100))
</script>

<template>
  <div>
    <div class="row brojke">
      <strong>{{ percent() }}%</strong>
      <span class="muted">{{ value }} / {{ max }} ETH</span>
    </div>
    <div class="bar" role="progressbar" :aria-valuenow="percent()" aria-valuemin="0" aria-valuemax="100">
      <div class="fill" :style="{ width: percent() + '%' }" />
    </div>
  </div>
</template>

<style scoped>
.brojke { align-items: baseline; font-variant-numeric: tabular-nums; }
.brojke strong { font-size: 1.25rem; }
.bar { background: var(--track); border-radius: 999px; height: 8px; overflow: hidden; margin-top: .35rem; }
.fill { background: var(--primary); height: 100%; border-radius: 999px; }
</style>
