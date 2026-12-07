<script setup>
import CampaignArt from './CampaignArt.vue'
import ProgressBar from './ProgressBar.vue'

defineProps({ campaign: Object })
const labels = { active: 'Aktivna', success: 'Uspjela', failed: 'Neuspjela' }
</script>

<template>
  <router-link :to="{ name: 'campaign', params: { id: campaign.id } }" class="card kartica">
    <div class="slika">
      <CampaignArt :id="campaign.id" />
      <span class="badge oznaka" :class="campaign.status">{{ labels[campaign.status] }}</span>
    </div>
    <div class="tijelo">
      <h3>{{ campaign.title }}</h3>
      <p class="muted opis">{{ campaign.description }}</p>
      <ProgressBar :value="campaign.raised" :max="campaign.goal" />
      <div class="row dno">
        <span class="muted">{{ campaign.status === 'active' ? `Preostalo dana: ${campaign.daysLeft}` : 'Kampanja je završena' }}</span>
        <span class="vise">{{ campaign.status === 'active' ? 'Uloži' : 'Detalji' }} &rarr;</span>
      </div>
    </div>
  </router-link>
</template>

<style scoped>
.kartica { display: flex; flex-direction: column; padding: 0; overflow: hidden; color: inherit; transition: box-shadow .2s, transform .2s, border-color .2s; }
.kartica:hover { border-color: var(--primary-text); box-shadow: var(--shadow-up); transform: translateY(-3px); text-decoration: none; }
.slika { position: relative; height: 140px; }
.oznaka { position: absolute; top: .75rem; left: .75rem; }
.tijelo { display: flex; flex-direction: column; flex: 1; gap: .6rem; padding: 1.1rem 1.25rem; }
h3 { margin: 0; }
.opis { flex: 1; margin: 0; }
.dno { border-top: 1px solid var(--border); padding-top: .75rem; }
.vise { color: var(--primary-text); font-weight: 700; font-size: .88rem; white-space: nowrap; }
</style>
