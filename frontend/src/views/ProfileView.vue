<script setup>
import { ref } from 'vue'
import { useMockStore } from '../stores/mock'
import { useNovcanikStore } from '../stores/novcanik'
import { useWalletStore, formatWei } from '../stores/wallet'
import TxLog from '../components/TxLog.vue'

const store = useMockStore()
const wallet = useWalletStore()
const novcanik = useNovcanikStore()

const to = ref('')
const amount = ref('')

const statusText = {
  pending: 'Čeka potvrdu...',
  confirmed: 'Potvrđeno',
  failed: 'Transakcija nije uspjela',
  unknown: 'Status nepoznat, provjeri na Etherscanu',
}

async function send() {
  if (await wallet.sendEth(to.value, amount.value)) {
    to.value = ''
    amount.value = ''
  }
}
</script>

<template>
  <div class="page-head">
    <h1>Moj profil</h1>
    <p v-if="novcanik.spojen" class="adresa">{{ novcanik.adresa }}</p>
    <p v-else>Spoji MetaMask da vidiš svoje stanje.</p>
  </div>

  <div class="stats">
    <div class="card">
      <div class="stat-label">Stanje</div>
      <div class="stat-value">{{ novcanik.ethSaldo === null ? '–' : `${formatWei(novcanik.ethSaldo)} ETH` }}</div>
      <div v-if="novcanik.krivaMreza" class="muted">Prebaci na Sepolia da vidiš stanje.</div>
    </div>
    <div class="card">
      <div class="stat-label">Tokeni</div>
      <div class="stat-value">{{ novcanik.saldo === null ? '–' : `${novcanik.saldo} REN` }}</div>
    </div>
    <div class="card">
      <div class="stat-label">Provizija za povući (mockup)</div>
      <div class="stat-value">{{ store.pendingCommission.toFixed(4) }} ETH</div>
      <button class="secondary" :disabled="store.pendingCommission <= 0" @click="store.claimCommission()">Povuci proviziju</button>
    </div>
  </div>

  <div class="card" style="margin-top: 1rem">
    <h3>Pošalji ETH</h3>
    <p class="muted">Šalje pravi Sepolia ETH na drugi novčanik. Potvrđuješ u MetaMasku.</p>
    <form class="form" @submit.prevent="send">
      <div>
        <label for="to">Adresa primatelja</label>
        <input id="to" v-model="to" class="mono" placeholder="0x..." spellcheck="false" autocomplete="off" />
      </div>
      <div>
        <label for="amount">Iznos (ETH)</label>
        <input id="amount" v-model="amount" inputmode="decimal" placeholder="0.01" />
      </div>
      <button type="submit" :disabled="!novcanik.spojen || novcanik.krivaMreza || wallet.sending || !to || !amount">
          {{ wallet.sending ? 'Čekam MetaMask...' : 'Pošalji' }}
      </button>
    </form>
    <p v-if="wallet.sendError" class="notice" style="margin-top: .75rem">{{ wallet.sendError }}</p>
    <p v-if="wallet.lastTx" style="margin-top: .75rem">
      {{ statusText[wallet.lastTx.status] }}:
      <a :href="'https://sepolia.etherscan.io/tx/' + wallet.lastTx.hash" target="_blank" rel="noopener">{{ wallet.lastTx.hash.slice(0, 10) }}...{{ wallet.lastTx.hash.slice(-8) }}</a>
    </p>
  </div>

  <TxLog />

  <div class="card" style="margin-top: 1rem">
    <h3>Moji ulozi (mockup)</h3>
    <div v-for="c in store.campaigns.filter((x) => x.myInvestment > 0)" :key="c.id" class="row list-line">
      <router-link :to="{ name: 'campaign', params: { id: c.id } }">{{ c.title }}</router-link>
      <span>{{ c.myInvestment }} ETH</span>
    </div>
    <p v-if="!store.campaigns.some((x) => x.myInvestment > 0)" class="muted">Još nema uloga.</p>
  </div>
</template>

<style scoped>
.adresa { font-family: ui-monospace, Menlo, monospace; font-size: .9rem; overflow-wrap: anywhere; }
.mono { font-family: ui-monospace, Menlo, monospace; }
.stats button { margin-top: .75rem; }
</style>
