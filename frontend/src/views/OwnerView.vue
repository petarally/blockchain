<script setup>
import { reactive, ref } from 'vue'
import { useMockStore } from '../stores/mock'
import { useNovcanikStore } from '../stores/novcanik'

const store = useMockStore()
const novcanik = useNovcanikStore()
const form = reactive({ title: '', description: '', goal: '', days: '' })
const revenue = ref('')

function create() {
  store.createCampaign(form)
  Object.assign(form, { title: '', description: '', goal: '', days: '' })
}

function uplati() {
  store.depositRevenue(revenue.value)
  revenue.value = ''
}
</script>

<template>
  <div class="page-head">
    <h1>Vlasnik (OP)</h1>
    <p>Otvaranje kampanja i uplata prihoda. Obje radnje su zasad mockup.</p>
  </div>

  <div v-if="!novcanik.spojen" class="notice upozorenje">Novčanik nije spojen. Ova stranica je namijenjena vlasniku ugovora.</div>
  <div v-else-if="novcanik.saldo !== null && !novcanik.jeVlasnik" class="notice upozorenje">
    Spojeni račun nije vlasnik ugovora. Obrasce možeš isprobati jer su mockup.
  </div>

  <div class="stupci">
    <form class="card form" @submit.prevent="create">
      <h3>Nova kampanja</h3>
      <div><label for="naziv">Naziv</label><input id="naziv" v-model="form.title" placeholder="npr. Potkrovlje" required /></div>
      <div><label for="opis">Opis</label><textarea id="opis" v-model="form.description" rows="3" placeholder="Što se obnavlja i zašto" /></div>
      <div class="par">
        <div><label for="cilj">Cilj (ETH)</label><input id="cilj" v-model="form.goal" type="number" min="0.01" step="0.01" required /></div>
        <div>
          <label for="rok">Rok (dana)</label><input id="rok" v-model="form.days" type="number" min="1" max="90" required />
          <div class="hint">Od 1 do 90 dana.</div>
        </div>
      </div>
      <button type="submit" :disabled="!form.title || !(form.goal > 0) || !(form.days >= 1 && form.days <= 90)">Stvori kampanju</button>
    </form>

    <form class="card form" @submit.prevent="uplati">
      <h3>Uplata prihoda u fond provizije</h3>
      <div>
        <div class="stat-label">Trenutno u fondu (mockup)</div>
        <div class="stat-value">{{ store.revenuePool }} ETH</div>
      </div>
      <div><label for="prihod">Iznos (ETH)</label><input id="prihod" v-model="revenue" type="number" min="0" step="any" /></div>
      <button type="submit" :disabled="!(revenue > 0)">Uplati</button>
    </form>
  </div>
</template>

<style scoped>
.upozorenje { margin-bottom: 1.25rem; }
.stupci { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); align-items: start; }
.par { display: grid; gap: 1rem; grid-template-columns: 1fr 1fr; }
h3 { margin: 0; }
</style>
