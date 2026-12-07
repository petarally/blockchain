<script setup>
import { onMounted } from 'vue'
import { useMockStore } from './stores/mock'
import { useNovcanikStore } from './stores/novcanik'
import { useWalletStore } from './stores/wallet'

const store = useMockStore()
const wallet = useWalletStore()
const novcanik = useNovcanikStore()

onMounted(() => {
  wallet.init()
  novcanik.init()
})
</script>

<template>
  <header class="topbar">
    <div class="container row">
      <router-link to="/" class="logo">RenoFund</router-link>
      <nav class="row">
        <router-link to="/">Kampanje</router-link>
        <router-link to="/profile">Moj profil</router-link>
        <router-link to="/owner">Vlasnik</router-link>
        <button v-if="novcanik.imaMetaMask !== false && !novcanik.spojen" :disabled="novcanik.spajanje" @click="novcanik.spoji()">
          {{ novcanik.spajanje ? 'Spajanje...' : 'Spoji MetaMask' }}
        </button>
      </nav>
    </div>
  </header>

  <main class="container">
    <div class="notice" style="margin-bottom: 1rem">
      Mockup: novčanik, ETH i REN saldo su stvarni (Sepolia), a kampanje i provizija su lažni.
    </div>
    <div v-if="novcanik.imaMetaMask === false" class="notice" style="margin-bottom: 1rem">
      MetaMask nije instaliran.
      <a href="https://metamask.io/download/" target="_blank" rel="noopener">Instaliraj MetaMask</a>
    </div>
    <div v-if="novcanik.krivaMreza" class="notice row" style="margin-bottom: 1rem">
      <span>Pogrešna mreža (chainId {{ novcanik.chainId }}). Očekuje se Sepolia, chainId {{ novcanik.ocekivaniChainId }}.</span>
      <button class="secondary" @click="novcanik.prebaciNaSepoliju()">Prebaci na Sepolia</button>
    </div>
    <div v-if="novcanik.greska" class="notice" style="margin-bottom: 1rem">{{ novcanik.greska }}</div>
    <div v-if="novcanik.spojen" class="card" style="margin-bottom: 1rem">
      <div class="muted">Adresa</div>
      <div class="adresa">{{ novcanik.adresa }}</div>
      <template v-if="!novcanik.krivaMreza">
        <div class="muted">Saldo</div>
        <div>{{ novcanik.saldo === null ? '...' : `${novcanik.saldo} REN` }}</div>
        <div class="muted">Uloga</div>
        <div>{{ novcanik.saldo === null ? '...' : novcanik.jeVlasnik ? 'Vlasnik' : 'Investitor' }}</div>
      </template>
    </div>
    <router-view />
  </main>

  <div v-if="store.toast" class="toast">{{ store.toast }}</div>
</template>

<style scoped>
.topbar { background: var(--card); border-bottom: 1px solid var(--border); }
.topbar .container { padding-top: .8rem; padding-bottom: .8rem; }
.logo { font-weight: 700; font-size: 1.25rem; }
nav { gap: 1.25rem; }
.adresa { overflow-wrap: anywhere; }
</style>
