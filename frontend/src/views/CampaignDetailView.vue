<script setup>
import { computed, ref } from 'vue'
import CampaignArt from '../components/CampaignArt.vue'
import ProgressBar from '../components/ProgressBar.vue'
import { useMockStore } from '../stores/mock'

const props = defineProps({ id: String })
const store = useMockStore()
const campaign = computed(() => store.campaignById(props.id))
const amount = ref('')
const brziIznosi = ['0.05', '0.1', '0.5']
const labels = { active: 'Aktivna', success: 'Uspjela', failed: 'Neuspjela' }
const phaseLabels = { locked: 'Zaključana', pending: 'Čeka glasanje', released: 'Isplaćena' }
const phaseClass = { locked: '', pending: 'active', released: 'success' }

const problem = computed(() => store.problemUlaganja(amount.value))

function ulozi() {
  if (problem.value) return
  store.invest(campaign.value.id, amount.value)
  amount.value = ''
}
</script>

<template>
  <div v-if="campaign">
    <p><router-link to="/">&larr; Sve kampanje</router-link></p>

    <div class="card zaglavlje">
      <div class="slika"><CampaignArt :id="campaign.id" /></div>
      <div class="opis">
        <span class="badge" :class="campaign.status">{{ labels[campaign.status] }}</span>
        <h1>{{ campaign.title }}</h1>
        <p class="muted">{{ campaign.description }}</p>
      </div>
    </div>

    <div class="stupci">
      <div class="stack">
        <div class="card">
          <ProgressBar :value="campaign.raised" :max="campaign.goal" />
          <p v-if="campaign.status === 'active'" class="muted dani">Preostalo dana: {{ campaign.daysLeft }}</p>
        </div>

        <div class="card">
          <h3>Faze isplate (mockup)</h3>
          <ol class="crta">
            <li v-for="p in campaign.phases" :key="p.name" :class="p.status">
              <div class="row">
                <div>
                  <div>{{ p.name }}</div>
                  <div class="muted">{{ p.amount }} ETH</div>
                </div>
                <div class="row">
                  <span class="badge" :class="phaseClass[p.status]">{{ phaseLabels[p.status] }}</span>
                  <button v-if="p.status === 'pending'" class="secondary small" @click="p.status = 'released'">Glasaj za</button>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </div>

      <aside class="card">
        <form v-if="campaign.status === 'active'" class="form" novalidate @submit.prevent="ulozi">
          <h3>Uloži (mockup)</h3>
          <div>
            <label for="iznos">Iznos (ETH)</label>
            <input id="iznos" v-model="amount" inputmode="decimal" placeholder="0.1" autocomplete="off"
                   :aria-invalid="!!amount && !!problem" aria-describedby="iznos-pomoc" />
            <div class="segmented brzi">
              <button v-for="v in brziIznosi" :key="v" type="button" :aria-pressed="amount === v" @click="amount = v">{{ v }} ETH</button>
            </div>
            <div id="iznos-pomoc" class="hint" :class="{ bad: amount && problem }">
              {{ problem || 'Iznos je ispravan.' }}
            </div>
          </div>
          <div class="dobivas">
            <span class="muted">Dobivaš</span>
            <strong>{{ problem ? 0 : store.tokensFor(amount) }} REN</strong>
          </div>
          <button type="submit" :disabled="!!problem">Uloži ETH</button>
        </form>
        <div v-else-if="campaign.status === 'failed' && campaign.myInvestment > 0" class="form">
          <h3>Kampanja nije uspjela</h3>
          <div class="muted">Tvoj ulog: {{ campaign.myInvestment }} ETH</div>
          <button @click="store.refund(campaign.id)">Povuci ulog</button>
        </div>
        <div v-else>
          <h3>Kampanja je završena</h3>
          <p class="muted">Nove uplate nisu moguće.</p>
          <p v-if="campaign.myInvestment > 0">Tvoj ulog (mockup): <strong>{{ campaign.myInvestment }} ETH</strong></p>
        </div>
      </aside>
    </div>
  </div>
  <div v-else class="card">
    <p>Kampanja ne postoji.</p>
    <router-link to="/" class="btn">Natrag na kampanje</router-link>
  </div>
</template>

<style scoped>
.zaglavlje { display: grid; grid-template-columns: 1fr 1.4fr; padding: 0; overflow: hidden; margin-bottom: 1.25rem; }
.zaglavlje .slika { min-height: 190px; }
.opis { padding: 1.5rem; align-self: center; }
.opis h1 { margin-top: .6rem; }
.stupci { display: grid; gap: 1.25rem; grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr); align-items: start; }
.dani { margin: .75rem 0 0; }
aside { position: sticky; top: 90px; }
aside h3 { margin: 0; }
aside .form > button { align-self: stretch; }
.brzi { margin-top: .5rem; }
.dobivas { display: flex; justify-content: space-between; align-items: baseline; padding: .75rem 1rem; background: var(--primary-soft); border-radius: 12px; }
.dobivas strong { font-size: 1.3rem; }
.crta { list-style: none; margin: .75rem 0 0; padding: 0; }
.crta li { position: relative; padding: 0 0 1.25rem 1.75rem; }
.crta li:last-child { padding-bottom: 0; }
.crta li::before { content: ''; position: absolute; left: 0; top: .4rem; width: 12px; height: 12px; border-radius: 50%; background: var(--card); border: 2px solid var(--border); }
.crta li::after { content: ''; position: absolute; left: 6px; top: 1.35rem; bottom: -.2rem; width: 2px; background: var(--border); }
.crta li:last-child::after { display: none; }
.crta li.released::before { background: var(--ok); border-color: var(--ok); }
.crta li.pending::before { border-color: var(--warn); }
@media (max-width: 760px) {
  .zaglavlje, .stupci { grid-template-columns: minmax(0, 1fr); }
  .zaglavlje .slika { min-height: 0; height: 140px; }
  aside { position: static; order: -1; }
}
</style>
