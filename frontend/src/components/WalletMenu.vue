<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useNovcanikStore } from '../stores/novcanik'
import { formatWei } from '../stores/wallet'

const novcanik = useNovcanikStore()
const route = useRoute()
const otvoren = ref(false)
const kopirano = ref('')
const korijen = ref(null)

const kratkaAdresa = computed(() => `${novcanik.adresa.slice(0, 6)}...${novcanik.adresa.slice(-4)}`)
const ucitava = computed(() => novcanik.saldo === null && !novcanik.greska)

async function kopiraj() {
  try {
    await navigator.clipboard.writeText(novcanik.adresa)
    kopirano.value = 'Kopirano'
  } catch (e) {
    kopirano.value = 'Nije uspjelo'
  }
  setTimeout(() => (kopirano.value = ''), 2000)
}

function odjavi() {
  otvoren.value = false
  novcanik.odjavi()
}

const klikVani = (e) => {
  if (!korijen.value?.contains(e.target)) otvoren.value = false
}
const tipka = (e) => {
  if (e.key === 'Escape') otvoren.value = false
}
watch(() => route.fullPath, () => (otvoren.value = false))
onMounted(() => {
  document.addEventListener('click', klikVani)
  document.addEventListener('keydown', tipka)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', klikVani)
  document.removeEventListener('keydown', tipka)
})
</script>

<template>
  <button v-if="novcanik.imaMetaMask !== false && !novcanik.spojen" :disabled="novcanik.spajanje" @click="novcanik.spoji()">
    {{ novcanik.spajanje ? 'Spajanje...' : 'Spoji MetaMask' }}
  </button>

  <div v-else-if="novcanik.spojen" ref="korijen" class="omot">
    <button class="chip" :aria-expanded="otvoren" aria-haspopup="true" @click="otvoren = !otvoren">
      <span class="dot" :class="{ bad: novcanik.krivaMreza }" />
      <span class="mono">{{ kratkaAdresa }}</span>
      <span v-if="novcanik.krivaMreza" class="badge failed">Pogrešna mreža</span>
      <template v-else>
        <strong v-if="!ucitava">{{ novcanik.saldo === null ? '–' : `${novcanik.saldo} REN` }}</strong>
        <span v-else class="skeleton" />
        <span v-if="novcanik.saldo !== null" class="badge uloga" :class="{ success: novcanik.jeVlasnik }">
          {{ novcanik.jeVlasnik ? 'Vlasnik' : 'Investitor' }}
        </span>
      </template>
      <span aria-hidden="true">▾</span>
    </button>

    <div v-if="otvoren" class="card izbornik">
      <div class="stat-label">Adresa</div>
      <div class="mono adresa">{{ novcanik.adresa }}</div>
      <button class="secondary small" @click="kopiraj">{{ kopirano || 'Kopiraj adresu' }}</button>
      <dl v-if="!novcanik.krivaMreza">
        <dt>REN</dt><dd>{{ novcanik.saldo ?? '–' }}</dd>
        <dt>ETH</dt><dd>{{ novcanik.ethSaldo === null ? '–' : formatWei(novcanik.ethSaldo) }}</dd>
        <dt>Mreža</dt><dd>Sepolia</dd>
        <dt>Uloga</dt><dd>{{ novcanik.saldo === null ? '–' : novcanik.jeVlasnik ? 'Vlasnik' : 'Investitor' }}</dd>
      </dl>
      <button v-else class="small" @click="novcanik.prebaciNaSepoliju()">Prebaci na Sepolia</button>
      <a :href="`https://eth-sepolia.blockscout.com/address/${novcanik.adresa}`" target="_blank" rel="noopener">Račun na Blockscoutu &nearr;</a>
      <button class="secondary small" @click="odjavi">Odjavi se</button>
    </div>
  </div>
</template>

<style scoped>
.omot { position: relative; }
.chip { background: var(--card); color: var(--text); border-color: var(--border); border-radius: 999px; padding: .4rem .85rem; font-weight: 500; font-size: .86rem; }
.chip:hover:not(:disabled) { background: var(--card); border-color: var(--primary-text); }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ok); }
.dot.bad { background: var(--bad); }
.izbornik { position: absolute; right: 0; top: calc(100% + .5rem); width: min(300px, calc(100vw - 2rem)); display: flex; flex-direction: column; gap: .6rem; box-shadow: var(--shadow-up); z-index: 30; }
.adresa { font-size: .85rem; overflow-wrap: anywhere; }
dl { display: grid; grid-template-columns: auto 1fr; gap: .25rem 1rem; margin: 0; padding: .6rem 0; border-block: 1px solid var(--border); font-size: .9rem; }
dt { color: var(--muted); }
dd { margin: 0; text-align: right; font-weight: 650; font-variant-numeric: tabular-nums; }
.chip strong { white-space: nowrap; }
/* na uskom zaslonu uloga je u izborniku */
@media (max-width: 480px) { .uloga { display: none; } .chip { padding: .4rem .65rem; } }
</style>
