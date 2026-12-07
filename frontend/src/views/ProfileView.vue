<script setup>
import { computed, ref } from 'vue'
import { isAddress } from 'ethers'
import { useMockStore } from '../stores/mock'
import { useNovcanikStore } from '../stores/novcanik'
import { useWalletStore, formatWei } from '../stores/wallet'
import TxLog from '../components/TxLog.vue'

const store = useMockStore()
const wallet = useWalletStore()
const novcanik = useNovcanikStore()

const to = ref('')
const amount = ref('')

const ucitava = computed(() => novcanik.spojen && !novcanik.krivaMreza && novcanik.ethSaldo === null && !novcanik.greska)
const spreman = computed(() => novcanik.spojen && !novcanik.krivaMreza)

const greskaAdrese = computed(() => {
  const v = to.value.trim()
  if (!v) return ''
  if (!v.startsWith('0x') || !isAddress(v)) return 'Adresa nije ispravna (0x i 40 znakova; provjeri i velika/mala slova).'
  if (v.toLowerCase() === novcanik.adresa.toLowerCase()) return 'To je tvoja adresa.'
  return ''
})
const greskaIznosa = computed(() => {
  const v = amount.value.trim().replace(',', '.')
  if (!v) return ''
  return /^\d+(\.\d{1,18})?$/.test(v) && Number(v) > 0 ? '' : 'Upiši iznos veći od 0, npr. 0.01.'
})
const mozeSlati = computed(
  () => spreman.value && !wallet.sending && to.value.trim() && amount.value.trim() && !greskaAdrese.value && !greskaIznosa.value,
)

const koraci = ['Potpis u MetaMasku', 'Čeka potvrdu', 'Potvrđeno']
// indeks koraka koji je u tijeku; 3 znaci da je sve gotovo
const korak = computed(() => {
  if (wallet.sending) return 0
  if (!wallet.lastTx) return null
  return wallet.lastTx.status === 'confirmed' ? 3 : 1
})
const problemTx = computed(() => {
  if (wallet.sending) return ''
  if (wallet.lastTx?.status === 'failed') return 'Transakcija nije uspjela.'
  if (wallet.lastTx?.status === 'unknown') return 'Status nepoznat, provjeri na Etherscanu.'
  return ''
})

async function maksimum() {
  const iznos = await wallet.maksimalniIznos(greskaAdrese.value ? '' : to.value.trim())
  if (iznos !== null) amount.value = iznos
}

async function send() {
  if (!mozeSlati.value) return
  if (await wallet.sendEth(to.value, amount.value)) {
    to.value = ''
    amount.value = ''
  }
}
</script>

<template>
  <div class="page-head">
    <h1>Moj profil</h1>
    <p v-if="novcanik.spojen" class="mono adresa">{{ novcanik.adresa }}</p>
    <p v-else>Spoji MetaMask da vidiš svoje stanje.</p>
  </div>

  <div v-if="!novcanik.spojen && novcanik.imaMetaMask !== false" class="card prazno">
    <h3>Novčanik nije spojen</h3>
    <p class="muted">Spajanjem dijeliš samo svoju adresu. To još nije potpis transakcije.</p>
    <button :disabled="novcanik.spajanje" @click="novcanik.spoji()">{{ novcanik.spajanje ? 'Spajanje...' : 'Spoji MetaMask' }}</button>
  </div>

  <div class="stats">
    <div class="card">
      <div class="stat-label">Stanje</div>
      <div class="stat-value">
        <span v-if="ucitava" class="skeleton" />
        <template v-else>{{ novcanik.ethSaldo === null ? '–' : `${formatWei(novcanik.ethSaldo)} ETH` }}</template>
      </div>
      <div v-if="novcanik.krivaMreza" class="muted">Prebaci na Sepolia da vidiš stanje.</div>
    </div>
    <div class="card">
      <div class="stat-label">Tokeni</div>
      <div class="stat-value">
        <span v-if="ucitava" class="skeleton" />
        <template v-else>{{ novcanik.saldo === null ? '–' : `${novcanik.saldo} REN` }}</template>
      </div>
    </div>
    <div class="card">
      <div class="stat-label">Provizija za povući (mockup)</div>
      <div class="stat-value">{{ store.pendingCommission.toFixed(4) }} ETH</div>
      <button class="secondary small povuci" :disabled="store.pendingCommission <= 0" @click="store.claimCommission()">Povuci proviziju</button>
    </div>
  </div>

  <div class="card">
    <h3>Pošalji ETH</h3>
    <p class="muted">Šalje pravi Sepolia ETH na drugi novčanik. Potvrđuješ u MetaMasku.</p>
    <form class="form" novalidate @submit.prevent="send">
      <div>
        <label for="to">Adresa primatelja</label>
        <input id="to" v-model="to" class="mono" placeholder="0x..." spellcheck="false" autocomplete="off"
               :aria-invalid="!!greskaAdrese" aria-describedby="to-greska" />
        <div id="to-greska" class="hint bad">{{ greskaAdrese }}</div>
      </div>
      <div>
        <label for="amount">Iznos (ETH)</label>
        <div class="with-action">
          <input id="amount" v-model="amount" inputmode="decimal" placeholder="0.01" autocomplete="off"
                 :aria-invalid="!!greskaIznosa" aria-describedby="amount-greska" />
          <button type="button" class="secondary" :disabled="!spreman || novcanik.ethSaldo === null" @click="maksimum">Max</button>
        </div>
        <div id="amount-greska" class="hint bad">{{ greskaIznosa }}</div>
      </div>
      <button type="submit" :disabled="!mozeSlati">{{ wallet.sending ? 'Čekam MetaMask...' : 'Pošalji' }}</button>
      <div v-if="!spreman" class="hint">{{ novcanik.krivaMreza ? 'Prebaci na Sepolia za slanje.' : 'Spoji MetaMask za slanje.' }}</div>
    </form>

    <p v-if="wallet.sendError" class="notice error status" role="alert">{{ wallet.sendError }}</p>

    <div v-if="korak !== null" class="status" aria-live="polite">
      <ol class="koraci">
        <li v-for="(k, i) in koraci" :key="k" :class="{ gotov: i < korak, tijek: i === korak && !problemTx }">
          <span class="krug">{{ i < korak ? '✓' : i + 1 }}</span>{{ k }}
        </li>
      </ol>
      <p v-if="problemTx" class="notice error">{{ problemTx }}</p>
      <a v-if="wallet.lastTx && !wallet.sending" :href="'https://sepolia.etherscan.io/tx/' + wallet.lastTx.hash" target="_blank" rel="noopener">
        Transakcija {{ wallet.lastTx.hash.slice(0, 10) }}...{{ wallet.lastTx.hash.slice(-8) }} &nearr;
      </a>
    </div>
  </div>

  <TxLog />

  <div class="card ulozi">
    <h3>Moji ulozi (mockup)</h3>
    <div v-for="c in store.campaigns.filter((x) => x.myInvestment > 0)" :key="c.id" class="row list-line">
      <router-link :to="{ name: 'campaign', params: { id: c.id } }">{{ c.title }}</router-link>
      <span>{{ c.myInvestment }} ETH</span>
    </div>
    <p v-if="!store.campaigns.some((x) => x.myInvestment > 0)" class="muted">
      Još nema uloga. <router-link to="/">Pogledaj kampanje</router-link>
    </p>
  </div>
</template>

<style scoped>
.adresa { font-size: .9rem; overflow-wrap: anywhere; }
.prazno { margin-bottom: 1.5rem; }
.povuci { margin-top: .6rem; }
.status { margin-top: 1rem; }
.ulozi { margin-top: 1.25rem; }
.hint:empty { display: none; }
.koraci { list-style: none; display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; padding: 0; margin: 0 0 .75rem; }
.koraci li { display: flex; align-items: center; gap: .5rem; color: var(--muted); font-size: .9rem; }
.krug { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--track); font-size: .8rem; font-weight: 700; }
.koraci li.gotov { color: var(--text); }
.koraci li.gotov .krug { background: var(--ok-soft); color: var(--ok); }
.koraci li.tijek { color: var(--text); font-weight: 650; }
.koraci li.tijek .krug { background: var(--warn-soft); color: var(--warn); animation: puls 1.2s ease-in-out infinite; }
@keyframes puls { 50% { transform: scale(1.12); } }
</style>
