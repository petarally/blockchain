<script setup>
import { computed, ref } from 'vue'
import ProgressBar from '../components/ProgressBar.vue'
import { useMockStore } from '../stores/mock'

const props = defineProps({ id: String })
const store = useMockStore()
const campaign = computed(() => store.campaignById(props.id))
const amount = ref('')
const labels = { active: 'Aktivna', success: 'Uspjela', failed: 'Neuspjela' }
const phaseLabels = { locked: 'Zaključana', pending: 'Čeka glasanje', released: 'Isplaćena' }
const phaseClass = { locked: '', pending: 'active', released: 'success' }
</script>

<template>
  <div v-if="campaign">
    <p><router-link to="/">&larr; Sve kampanje</router-link></p>
    <div class="page-head">
      <span class="badge" :class="campaign.status">{{ labels[campaign.status] }}</span>
      <h1>{{ campaign.title }}</h1>
      <p>{{ campaign.description }}</p>
    </div>

    <div class="stupci">
      <div class="stack">
        <div class="card">
          <ProgressBar :value="campaign.raised" :max="campaign.goal" />
          <p v-if="campaign.status === 'active'" class="muted dani">Preostalo dana: {{ campaign.daysLeft }}</p>
        </div>

        <div class="card">
          <h3>Faze isplate</h3>
          <div v-for="p in campaign.phases" :key="p.name" class="row list-line">
            <div>
              <div>{{ p.name }}</div>
              <div class="muted">{{ p.amount }} ETH</div>
            </div>
            <div class="row">
              <span class="badge" :class="phaseClass[p.status]">{{ phaseLabels[p.status] }}</span>
              <button v-if="p.status === 'pending'" class="secondary" @click="p.status = 'released'">Glasaj za</button>
            </div>
          </div>
        </div>
      </div>

      <aside class="card form">
        <template v-if="campaign.status === 'active'">
          <h3>Uloži (mockup)</h3>
          <div>
            <label for="iznos">Iznos (ETH)</label>
            <input id="iznos" v-model="amount" type="number" min="0" step="0.1" placeholder="0.1" />
          </div>
          <div class="muted">Dobivaš: {{ store.tokensFor(amount || 0) }} REN</div>
          <button @click="store.invest(campaign.id, amount)">Uloži ETH</button>
        </template>
        <template v-else-if="campaign.status === 'failed' && campaign.myInvestment > 0">
          <h3>Kampanja nije uspjela</h3>
          <div class="muted">Tvoj ulog: {{ campaign.myInvestment }} ETH</div>
          <button @click="store.refund(campaign.id)">Povuci ulog</button>
        </template>
        <template v-else>
          <h3>Kampanja je završena</h3>
          <div class="muted">Nove uplate nisu moguće.</div>
          <div v-if="campaign.myInvestment > 0">Tvoj ulog (mockup): <strong>{{ campaign.myInvestment }} ETH</strong></div>
        </template>
      </aside>
    </div>
  </div>
  <p v-else>Kampanja ne postoji.</p>
</template>

<style scoped>
.page-head h1 { margin-top: .5rem; }
.stupci { display: grid; gap: 1.25rem; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); align-items: start; }
.dani { margin: .75rem 0 0; }
aside h3 { margin: 0; }
aside button { align-self: stretch; }
@media (max-width: 760px) { .stupci { grid-template-columns: minmax(0, 1fr); } }
</style>
