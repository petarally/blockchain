<script setup>
// vlastite ilustracije prostorija; nova kampanja dobiva opcu sliku
defineProps({ id: Number })
</script>

<template>
  <svg class="art" viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="140" class="wall" />
    <rect y="108" width="320" height="32" class="floor" />
    <g class="ink">
      <template v-if="id === 1">
        <rect x="86" y="62" width="12" height="52" rx="4" />
        <rect x="98" y="86" width="130" height="18" rx="4" />
        <rect x="104" y="74" width="34" height="14" rx="6" class="light" />
        <path d="M222 104v12M104 104v12" />
        <rect x="150" y="26" width="42" height="34" rx="3" class="light" />
        <path d="M156 52l11-12 8 8 6-5 7 9M248 116V70M236 70h24l-6-20h-12z" />
      </template>
      <template v-else-if="id === 2">
        <rect x="70" y="76" width="180" height="40" rx="3" />
        <path d="M115 76v40M160 76v40M205 76v40M100 90h6M145 90h6M190 90h6M235 90h6" />
        <rect x="76" y="22" width="52" height="30" rx="3" class="light" />
        <rect x="192" y="22" width="52" height="30" rx="3" class="light" />
        <path d="M148 24h24v16l10 10h-44l10-10zM178 76v-8h20v8M96 76V62q0-6 8-6h6" />
      </template>
      <template v-else-if="id === 3">
        <rect x="96" y="24" width="60" height="34" rx="3" class="light" />
        <path d="M126 24v34M96 41h60" />
        <path d="M92 116V84h96v32M84 92v24M196 92v24M84 100h112" />
        <path d="M230 116V48M216 48h28l-8-18h-12zM258 116V96M250 96q8-26 16 0z" />
      </template>
      <template v-else>
        <path d="M100 70l60-44 60 44M112 62v54h96V62M146 116V84h28v32" />
        <rect x="122" y="76" width="16" height="16" class="light" />
        <rect x="182" y="76" width="16" height="16" class="light" />
      </template>
    </g>
  </svg>
</template>

<style scoped>
.art { display: block; width: 100%; height: 100%; }
.wall { fill: var(--art-wall); }
.floor { fill: var(--art-floor); }
.ink { fill: none; stroke: var(--art-ink); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.ink .light { fill: var(--art-light); }
</style>
