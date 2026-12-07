<script setup>
import ProgressBar from './ProgressBar.vue'

defineProps({ campaign: Object })
const labels = { active: 'Aktivna', success: 'Uspjela', failed: 'Neuspjela' }
</script>

<template>
  <router-link :to="{ name: 'campaign', params: { id: campaign.id } }" class="card kartica">
    <div><span class="badge" :class="campaign.status">{{ labels[campaign.status] }}</span></div>
    <h3>{{ campaign.title }}</h3>
    <p class="muted opis">{{ campaign.description }}</p>
    <ProgressBar :value="campaign.raised" :max="campaign.goal" />
    <div class="row dno">
      <span class="muted">{{ campaign.status === 'active' ? `Preostalo dana: ${campaign.daysLeft}` : 'Kampanja je završena' }}</span>
      <span class="vise">Detalji &rarr;</span>
    </div>
  </router-link>
</template>

<style scoped>
.kartica { display: flex; flex-direction: column; gap: .6rem; color: inherit; transition: border-color .15s, transform .15s; }
.kartica:hover { border-color: var(--primary); transform: translateY(-2px); text-decoration: none; }
h3 { margin: 0; }
.opis { flex: 1; margin: 0; }
.dno { border-top: 1px solid var(--border); padding-top: .75rem; }
.vise { color: var(--primary); font-weight: 600; font-size: .88rem; white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .kartica { transition: none; } .kartica:hover { transform: none; } }
</style>
