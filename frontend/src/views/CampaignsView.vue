<script setup>
import { computed } from 'vue'
import CampaignCard from '../components/CampaignCard.vue'
import { useMockStore } from '../stores/mock'

const store = useMockStore()
const aktivne = computed(() => store.campaigns.filter((c) => c.status === 'active').length)
const prikupljeno = computed(() => Math.round(store.campaigns.reduce((s, c) => s + c.raised, 0) * 1000) / 1000)
</script>

<template>
  <div class="page-head">
    <h1>Kampanje</h1>
    <p>Uloži ETH u renovaciju prostorija i primaj udio u prihodu OP-a.</p>
  </div>

  <div class="stats">
    <div class="card">
      <div class="stat-label">Kampanje (mockup)</div>
      <div class="stat-value">{{ store.campaigns.length }}</div>
    </div>
    <div class="card">
      <div class="stat-label">Aktivne (mockup)</div>
      <div class="stat-value">{{ aktivne }}</div>
    </div>
    <div class="card">
      <div class="stat-label">Prikupljeno (mockup)</div>
      <div class="stat-value">{{ prikupljeno }} ETH</div>
    </div>
  </div>

  <div class="grid">
    <CampaignCard v-for="c in store.campaigns" :key="c.id" :campaign="c" />
  </div>
</template>
