<script setup>
import { reactive, ref } from 'vue'
import { useMockStore } from '../stores/mock'

const store = useMockStore()
const form = reactive({ title: '', description: '', goal: '', days: '' })
const revenue = ref('')

function create() {
  store.createCampaign(form)
  Object.assign(form, { title: '', description: '', goal: '', days: '' })
}
</script>

<template>
  <div class="page-head">
    <h1>Vlasnik (OP)</h1>
    <p>Otvaranje kampanja i uplata prihoda. Obje radnje su zasad mockup.</p>
  </div>

  <div class="stupci">
    <form class="card form" @submit.prevent="create">
      <h3>Nova kampanja</h3>
      <div><label for="naziv">Naziv</label><input id="naziv" v-model="form.title" /></div>
      <div><label for="opis">Opis</label><textarea id="opis" v-model="form.description" rows="3" /></div>
      <div class="par">
        <div><label for="cilj">Cilj (ETH)</label><input id="cilj" v-model="form.goal" type="number" min="0" step="any" /></div>
        <div><label for="rok">Rok (dana)</label><input id="rok" v-model="form.days" type="number" min="1" /></div>
      </div>
      <button type="submit" :disabled="!form.title || !form.goal || !form.days">Stvori kampanju</button>
    </form>

    <form class="card form" @submit.prevent="store.depositRevenue(revenue)">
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
.stupci { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); align-items: start; }
.par { display: grid; gap: 1rem; grid-template-columns: 1fr 1fr; }
h3 { margin: 0; }
</style>
