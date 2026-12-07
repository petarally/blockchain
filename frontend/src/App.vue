<script setup>
import { onMounted } from 'vue'
import PovijestDodjela from './components/PovijestDodjela.vue'
import WalletMenu from './components/WalletMenu.vue'
import { useMockStore } from './stores/mock'
import { useNovcanikStore } from './stores/novcanik'
import { useWalletStore } from './stores/wallet'
import { promijeniTemu, tema } from './tema'

const store = useMockStore()
const wallet = useWalletStore()
const novcanik = useNovcanikStore()

const stranice = [
  { to: '/', naziv: 'Kampanje', ikona: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10' },
  { to: '/profile', naziv: 'Moj profil', ikona: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c1-4 4-6 8-6s7 2 8 6' },
  { to: '/owner', naziv: 'Vlasnik', ikona: 'M14.5 9.5a4 4 0 1 1-5.5-3.7 4 4 0 0 1 5.5 3.7ZM13 12.5 20 20M16.5 16l2.5-2' },
]

onMounted(() => {
  wallet.init()
  novcanik.init()
})
</script>

<template>
  <header class="topbar">
    <div class="container bar-row">
      <router-link to="/" class="logo">
        <img src="/favicon.svg" alt="" width="30" height="30" />
        <span>RenoFund</span>
      </router-link>
      <nav class="gore" aria-label="Glavna navigacija">
        <router-link v-for="s in stranice" :key="s.to" :to="s.to">{{ s.naziv }}</router-link>
      </nav>
      <div class="desno">
        <button class="secondary tema" :aria-label="tema === 'dark' ? 'Uključi svijetlu temu' : 'Uključi tamnu temu'" @click="promijeniTemu">
          <span aria-hidden="true">{{ tema === 'dark' ? '☀' : '☾' }}</span>
        </button>
        <WalletMenu />
      </div>
    </div>
  </header>

  <main class="container sadrzaj">
    <div v-if="novcanik.imaMetaMask === false" class="notice poruka">
      MetaMask nije instaliran.
      <a href="https://metamask.io/download/" target="_blank" rel="noopener">Instaliraj MetaMask</a>
    </div>
    <div v-if="novcanik.krivaMreza" class="notice error row poruka mreza" role="alert">
      <span>Pogrešna mreža (chainId {{ novcanik.chainId }}). Očekuje se Sepolia, chainId {{ novcanik.ocekivaniChainId }}.</span>
      <button class="secondary small" @click="novcanik.prebaciNaSepoliju()">Prebaci na Sepolia</button>
    </div>
    <div v-if="novcanik.greska" class="notice error row poruka mreza" role="alert">
      <span>{{ novcanik.greska }}</span>
      <button v-if="novcanik.spojen" class="secondary small" @click="novcanik.osvjezi()">Pokušaj ponovno</button>
    </div>
    <p class="mockup">
      <span class="badge active">Mockup</span>
      Novčanik, ETH i REN saldo su stvarni (Sepolia), a kampanje i provizija su lažni.
    </p>
    <router-view />
    <PovijestDodjela />
  </main>

  <footer class="podnozje">
    <div class="container row">
      <span>RenoFund · Sepolia testna mreža</span>
      <a :href="`https://eth-sepolia.blockscout.com/address/${novcanik.adresaUgovora}`" target="_blank" rel="noopener">REN ugovor na Blockscoutu</a>
    </div>
  </footer>

  <nav class="dolje" aria-label="Glavna navigacija">
    <router-link v-for="s in stranice" :key="s.to" :to="s.to">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="s.ikona" /></svg>
      {{ s.naziv }}
    </router-link>
  </nav>

  <Transition name="toast">
    <div v-if="store.toast" class="toast" :class="store.toastTip" role="status">
      <span aria-hidden="true">{{ store.toastTip === 'error' ? '!' : '✓' }}</span>
      {{ store.toast }}
    </div>
  </Transition>
</template>

<style scoped>
.topbar { position: sticky; top: 0; z-index: 20; background: var(--header); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border); }
.bar-row { display: flex; align-items: center; gap: 2rem; min-height: 66px; }
.logo { display: flex; align-items: center; gap: .6rem; font-weight: 800; font-size: 1.2rem; color: var(--text); }
.logo:hover { text-decoration: none; }
.gore { display: flex; gap: .25rem; }
.gore a { padding: .45rem .8rem; border-radius: 9px; color: var(--muted); font-weight: 650; font-size: .92rem; }
.gore a:hover { background: var(--track); text-decoration: none; }
.gore a.router-link-exact-active { background: var(--primary-soft); color: var(--primary-text); }
.desno { margin-left: auto; display: flex; align-items: center; gap: .6rem; }
.tema { width: 38px; height: 38px; padding: 0; border-radius: 50%; font-size: 1.05rem; }
.sadrzaj { flex: 1; padding-top: 1.5rem; padding-bottom: 3rem; }
.poruka { margin-bottom: 1rem; }
.mreza { flex-wrap: wrap; }
.mockup { display: flex; align-items: center; gap: .6rem; color: var(--muted); font-size: .84rem; margin-bottom: 1.25rem; }
.podnozje { border-top: 1px solid var(--border); background: var(--card); font-size: .85rem; color: var(--muted); }
.podnozje .row { flex-wrap: wrap; padding-top: 1.1rem; padding-bottom: 1.1rem; }
.dolje { display: none; }
.toast {
  position: fixed; bottom: 1.25rem; right: 1.25rem; z-index: 40; display: flex; align-items: center; gap: .6rem;
  background: var(--card); color: var(--text); border: 1px solid var(--border); border-left: 5px solid var(--ok);
  padding: .8rem 1.1rem; border-radius: 12px; box-shadow: var(--shadow-up); max-width: calc(100vw - 2.5rem);
}
.toast.error { border-left-color: var(--bad); }
.toast-enter-active, .toast-leave-active { transition: opacity .2s, transform .2s; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(10px); }

@media (max-width: 700px) {
  .gore, .logo span { display: none; }
  .bar-row { gap: .75rem; }
  .podnozje { padding-bottom: 66px; }
  .dolje {
    display: grid; grid-template-columns: repeat(3, 1fr); position: fixed; inset: auto 0 0 0; z-index: 30;
    background: var(--card); border-top: 1px solid var(--border); padding-bottom: env(safe-area-inset-bottom);
  }
  .dolje a { display: flex; flex-direction: column; align-items: center; gap: .15rem; padding: .55rem 0; color: var(--muted); font-size: .75rem; font-weight: 650; }
  .dolje a:hover { text-decoration: none; }
  .dolje a.router-link-exact-active { color: var(--primary-text); }
  .dolje svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .toast { bottom: 80px; }
}
</style>

<style>
#app { min-height: 100vh; display: flex; flex-direction: column; }
</style>
