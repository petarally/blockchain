<script setup>
import { computed, onMounted } from 'vue'
import { useMockStore } from './stores/mock'
import { useNovcanikStore } from './stores/novcanik'
import { useWalletStore } from './stores/wallet'

const store = useMockStore()
const wallet = useWalletStore()
const novcanik = useNovcanikStore()

const kratkaAdresa = computed(() => `${novcanik.adresa.slice(0, 6)}...${novcanik.adresa.slice(-4)}`)
const explorer = 'https://eth-sepolia.blockscout.com/address/'

onMounted(() => {
  wallet.init()
  novcanik.init()
})
</script>

<template>
  <header class="topbar">
    <div class="container bar-row">
      <router-link to="/" class="logo">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        RenoFund
      </router-link>
      <nav>
        <router-link to="/">Kampanje</router-link>
        <router-link to="/profile">Moj profil</router-link>
        <router-link to="/owner">Vlasnik</router-link>
      </nav>
      <div class="racun">
        <button v-if="novcanik.imaMetaMask !== false && !novcanik.spojen" :disabled="novcanik.spajanje" @click="novcanik.spoji()">
          {{ novcanik.spajanje ? 'Spajanje...' : 'Spoji MetaMask' }}
        </button>
        <div v-else-if="novcanik.spojen" class="chip">
          <span class="dot" :class="{ bad: novcanik.krivaMreza }" />
          <a :href="explorer + novcanik.adresa" :title="novcanik.adresa" target="_blank" rel="noopener">{{ kratkaAdresa }}</a>
          <template v-if="!novcanik.krivaMreza">
            <strong>{{ novcanik.saldo === null ? '...' : `${novcanik.saldo} REN` }}</strong>
            <span v-if="novcanik.saldo !== null" class="badge" :class="{ success: novcanik.jeVlasnik }">
              {{ novcanik.jeVlasnik ? 'Vlasnik' : 'Investitor' }}
            </span>
          </template>
          <span v-else class="badge failed">Pogrešna mreža</span>
        </div>
      </div>
    </div>
  </header>

  <main class="container sadrzaj">
    <div v-if="novcanik.imaMetaMask === false" class="notice poruka">
      MetaMask nije instaliran.
      <a href="https://metamask.io/download/" target="_blank" rel="noopener">Instaliraj MetaMask</a>
    </div>
    <div v-if="novcanik.krivaMreza" class="notice error row poruka mreza">
      <span>Pogrešna mreža (chainId {{ novcanik.chainId }}). Očekuje se Sepolia, chainId {{ novcanik.ocekivaniChainId }}.</span>
      <button class="secondary" @click="novcanik.prebaciNaSepoliju()">Prebaci na Sepolia</button>
    </div>
    <div v-if="novcanik.greska" class="notice error poruka" role="alert">{{ novcanik.greska }}</div>
    <p class="mockup">
      <span class="badge active">Mockup</span>
      Novčanik, ETH i REN saldo su stvarni (Sepolia), a kampanje i provizija su lažni.
    </p>
    <router-view />
  </main>

  <footer class="podnozje">
    <div class="container row">
      <span>RenoFund · Sepolia testna mreža</span>
      <a :href="explorer + novcanik.adresaUgovora" target="_blank" rel="noopener">REN ugovor na Blockscoutu</a>
    </div>
  </footer>

  <div v-if="store.toast" class="toast" role="status">{{ store.toast }}</div>
</template>

<style scoped>
.topbar {
  position: sticky; top: 0; z-index: 10; background: rgba(255, 255, 255, .92);
  backdrop-filter: blur(8px); border-bottom: 1px solid var(--border);
}
.bar-row { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem 2rem; min-height: 64px; padding-top: .6rem; padding-bottom: .6rem; }
.logo { display: flex; align-items: center; gap: .55rem; font-weight: 750; font-size: 1.2rem; color: var(--text); }
.logo:hover { text-decoration: none; }
nav { display: flex; gap: .25rem; }
nav a { padding: .4rem .75rem; border-radius: 8px; color: var(--muted); font-weight: 600; font-size: .92rem; }
nav a:hover { background: var(--track); text-decoration: none; }
nav a.router-link-exact-active { background: var(--primary-soft); color: var(--primary); }
.racun { margin-left: auto; }
.chip {
  display: flex; align-items: center; flex-wrap: wrap; gap: .6rem; padding: .35rem .8rem;
  border: 1px solid var(--border); border-radius: 999px; background: #fff; font-size: .88rem;
}
.chip a { color: var(--text); font-family: ui-monospace, Menlo, monospace; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ok); }
.dot.bad { background: var(--bad); }
.sadrzaj { flex: 1; padding-top: 1.5rem; padding-bottom: 3rem; }
.poruka { margin-bottom: 1rem; }
.mreza { flex-wrap: wrap; }
.mockup { display: flex; align-items: center; gap: .6rem; color: var(--muted); font-size: .85rem; margin-bottom: 1.5rem; }
.podnozje { border-top: 1px solid var(--border); background: var(--card); font-size: .85rem; color: var(--muted); }
.podnozje .row { flex-wrap: wrap; padding-top: 1rem; padding-bottom: 1rem; }
@media (max-width: 600px) { .topbar { position: static; } }
</style>

<style>
#app { min-height: 100vh; display: flex; flex-direction: column; }
</style>
