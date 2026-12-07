<script setup>
import { computed, ref } from 'vue'
import CampaignArt from '../components/CampaignArt.vue'
import CampaignCard from '../components/CampaignCard.vue'
import { useMockStore } from '../stores/mock'
import { useNovcanikStore } from '../stores/novcanik'

const store = useMockStore()
const novcanik = useNovcanikStore()

const filtri = [
  { key: 'all', label: 'Sve' },
  { key: 'active', label: 'Aktivne' },
  { key: 'success', label: 'Uspjele' },
  { key: 'failed', label: 'Neuspjele' },
]
const filter = ref('all')
const vidljive = computed(() => store.campaigns.filter((c) => filter.value === 'all' || c.status === filter.value))
const aktivne = computed(() => store.campaigns.filter((c) => c.status === 'active').length)
const prikupljeno = computed(() => Math.round(store.campaigns.reduce((s, c) => s + c.raised, 0) * 100) / 100)

const koraci = [
  { naslov: 'Spoji MetaMask', opis: 'Aplikacija čita tvoju adresu i REN saldo na Sepoliji.' },
  { naslov: 'Uloži u kampanju', opis: 'Uplaćuješ ETH u koracima od 0,01 ETH dok traje rok.' },
  { naslov: 'Preuzmi REN', opis: 'Za uspjelu kampanju 1 REN po 0,01 ETH; za neuspjelu povrat uplate.' },
]
</script>

<template>
  <section class="hero card">
    <div class="tekst">
      <h1>Ulaži u obnovu prostora, korak po korak</h1>
      <p class="muted">Uloži ETH u renovaciju prostorija i primaj udio u prihodu OP-a.</p>
      <div class="akcije">
        <button v-if="novcanik.imaMetaMask !== false && !novcanik.spojen" :disabled="novcanik.spajanje" @click="novcanik.spoji()">
          {{ novcanik.spajanje ? 'Spajanje...' : 'Spoji MetaMask' }}
        </button>
        <router-link v-else-if="novcanik.spojen" to="/profile" class="btn">Moj profil</router-link>
        <a href="#kampanje" class="btn secondary">Pregledaj kampanje</a>
      </div>
    </div>
    <div class="slika"><CampaignArt /></div>
  </section>

  <section aria-label="Kako radi">
    <ol class="koraci">
      <li v-for="(k, i) in koraci" :key="k.naslov">
        <span class="broj">{{ i + 1 }}</span>
        <div>
          <strong>{{ k.naslov }}</strong>
          <div class="muted">{{ k.opis }}</div>
        </div>
      </li>
    </ol>
    <p class="hint">Koraci 2 i 3 opisuju planirana pravila: ugovor kampanja još nije objavljen.</p>
  </section>

  <section id="kampanje">
    <div class="row naslov">
      <h2>Kampanje</h2>
      <div class="segmented" role="group" aria-label="Filtar kampanja">
        <button v-for="f in filtri" :key="f.key" :aria-pressed="filter === f.key" @click="filter = f.key">{{ f.label }}</button>
      </div>
    </div>
    <p class="muted sazetak">
      Mockup: {{ store.campaigns.length }} kampanje · aktivnih {{ aktivne }} · prikupljeno {{ prikupljeno }} ETH
    </p>
    <div v-if="vidljive.length" class="grid">
      <CampaignCard v-for="c in vidljive" :key="c.id" :campaign="c" />
    </div>
    <div v-else class="card muted">Nema kampanja u ovoj skupini.</div>
  </section>
</template>

<style scoped>
.hero { display: grid; grid-template-columns: 1.2fr 1fr; padding: 0; overflow: hidden; margin-bottom: 1.5rem; }
.tekst { padding: 2.25rem 2rem; align-self: center; }
.tekst h1 { font-size: clamp(1.8rem, 4.2vw, 2.6rem); }
.tekst p { font-size: 1.05rem; }
.akcije { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 1.25rem; }
.slika { min-height: 220px; }
.koraci { list-style: none; padding: 0; margin: 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
.koraci li { display: flex; gap: .85rem; align-items: flex-start; }
.broj { flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--primary-soft); color: var(--primary-text); font-weight: 750; }
section[aria-label] { margin-bottom: 2.5rem; }
#kampanje { scroll-margin-top: 90px; }
.naslov { flex-wrap: wrap; }
.naslov h2 { margin: 0; }
.sazetak { margin: .5rem 0 1rem; }
@media (max-width: 760px) {
  .hero { grid-template-columns: 1fr; }
  .tekst { padding: 1.5rem 1.25rem; }
  .slika { order: -1; min-height: 0; height: 140px; }
}
</style>
