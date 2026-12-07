<script setup>
import { useNovcanikStore } from '../stores/novcanik'

const novcanik = useNovcanikStore()
const kratko = (v) => `${v.slice(0, 6)}...${v.slice(-4)}`
</script>

<template>
  <section v-if="novcanik.spojen && !novcanik.krivaMreza && novcanik.stanjeDodjela" class="card povijest">
    <div class="row">
      <h3>Povijest dodjela REN</h3>
      <span v-if="novcanik.stanjeDodjela === 'ok'" class="badge">Ukupno: {{ novcanik.dodjele.length }}</span>
    </div>
    <p class="muted">Stvarni podaci sa Sepolije: događaji Transfer s nulte adrese.</p>

    <p v-if="novcanik.stanjeDodjela === 'ucitava'"><span class="skeleton" /> Čitam događaje...</p>
    <div v-else-if="novcanik.stanjeDodjela === 'greska'" class="notice error row">
      <span>Povijest dodjela nije učitana.</span>
      <button class="secondary small" @click="novcanik.osvjezi()">Pokušaj ponovno</button>
    </div>
    <p v-else-if="!novcanik.dodjele.length" class="muted">Još nema dodjela.</p>
    <div v-else class="okvir">
      <table>
        <thead>
          <tr><th>Član</th><th class="broj">Iznos</th><th class="broj">Blok</th><th>Transakcija</th></tr>
        </thead>
        <tbody>
          <tr v-for="d in novcanik.dodjele" :key="`${d.hash}-${d.indeks}`">
            <td class="mono" :title="d.clan">{{ kratko(d.clan) }}</td>
            <td class="broj">{{ d.iznos }} REN</td>
            <td class="broj">{{ d.blok }}</td>
            <td>
              <a class="mono" :href="`https://sepolia.etherscan.io/tx/${d.hash}`" target="_blank" rel="noopener">{{ kratko(d.hash) }}</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.povijest { margin-top: 1.5rem; }
h3 { margin: 0; }
.okvir { overflow-x: auto; margin-top: .5rem; }
table { width: 100%; border-collapse: collapse; font-size: .9rem; white-space: nowrap; }
th { text-align: left; color: var(--muted); font-size: .72rem; text-transform: uppercase; letter-spacing: .08em; }
th, td { padding: .65rem .75rem .65rem 0; border-bottom: 1px solid var(--border); }
tr:last-child td { border-bottom: 0; }
.broj { text-align: right; font-variant-numeric: tabular-nums; padding-right: 1.5rem; }
</style>
