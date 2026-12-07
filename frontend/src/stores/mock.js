import { defineStore } from 'pinia'
import { useNovcanikStore } from './novcanik'

const TOKENS_PER_ETH = 100 // SPEC: 1 REN za svakih 0,01 ETH
let toastTimer = null

export const useMockStore = defineStore('mock', {
  state: () => ({
    ethBalance: 5,
    tokens: 250,
    totalSupply: 4000,
    revenuePool: 4, // ukupno uplaceno u fond provizije (ETH)
    claimed: 0.1, // koliko je moj racun vec povukao
    toast: '',
    toastTip: 'success',
    nextId: 4,
    campaigns: [
      {
        id: 1,
        title: 'Soba za goste, prvi kat',
        description: 'Renovacija stare sobe u apartman za najam.',
        goal: 10,
        raised: 10,
        daysLeft: 0,
        status: 'success',
        myInvestment: 2.5,
        phases: [
          { name: 'Rušenje i priprema', amount: 3, status: 'released' },
          { name: 'Instalacije', amount: 4, status: 'released' },
          { name: 'Završni radovi', amount: 3, status: 'pending' },
        ],
      },
      {
        id: 2,
        title: 'Zajednička kuhinja',
        description: 'Nova kuhinja za goste i radionice.',
        goal: 8,
        raised: 3.2,
        daysLeft: 21,
        status: 'active',
        myInvestment: 0,
        phases: [
          { name: 'Namještaj', amount: 4, status: 'locked' },
          { name: 'Aparati', amount: 4, status: 'locked' },
        ],
      },
      {
        id: 3,
        title: 'Podrumski studio',
        description: 'Adaptacija podruma u studio apartman.',
        goal: 12,
        raised: 2,
        daysLeft: 0,
        status: 'failed',
        myInvestment: 0,
        phases: [{ name: 'Sve faze', amount: 12, status: 'locked' }],
      },
    ],
  }),

  getters: {
    // spajanje novcanika je stvarno (novcanik store), ostalo je jos mock
    connected: () => useNovcanikStore().spojen,
    // provizija koju moze povuci: udio u fondu minus vec povuceno
    pendingCommission: (s) =>
      Math.max(0, (s.tokens / s.totalSupply) * s.revenuePool - s.claimed),
    campaignById: (s) => (id) => s.campaigns.find((c) => c.id === Number(id)),
  },

  actions: {
    notify(msg, tip = 'success') {
      this.toast = msg
      this.toastTip = tip
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => (this.toast = ''), 3000)
    },
    tokensFor(eth) {
      return Math.round(Number(String(eth).replace(',', '.')) * TOKENS_PER_ETH)
    },
    // prazan string znaci da je ulaganje moguce
    problemUlaganja(iznos) {
      const tekst = String(iznos).trim().replace(',', '.')
      if (!this.connected) return 'Prvo spoji MetaMask.'
      if (!tekst) return 'Upiši ili odaberi iznos.'
      if (!/^\d+(\.\d{1,2})?$/.test(tekst) || !(Number(tekst) >= 0.01)) {
        return 'Najmanje 0.01 ETH, u koracima od 0.01.'
      }
      if (Number(tekst) > this.ethBalance) return `Mockup stanje je ${this.ethBalance} ETH.`
      return ''
    },
    invest(id, eth) {
      const c = this.campaignById(id)
      const problem = this.problemUlaganja(eth)
      if (problem) return this.notify(problem, 'error')
      eth = Number(String(eth).replace(',', '.'))
      this.ethBalance = Math.round((this.ethBalance - eth) * 100) / 100
      c.raised = Math.round((c.raised + eth) * 1000) / 1000
      c.myInvestment += eth
      this.tokens += this.tokensFor(eth)
      this.totalSupply += this.tokensFor(eth)
      this.notify(`Uloženo ${eth} ETH`)
    },
    refund(id) {
      const c = this.campaignById(id)
      this.ethBalance += c.myInvestment
      this.tokens -= this.tokensFor(c.myInvestment)
      this.totalSupply -= this.tokensFor(c.myInvestment)
      c.myInvestment = 0
      this.notify('Ulog vraćen')
    },
    claimCommission() {
      this.claimed += this.pendingCommission
      this.ethBalance += this.pendingCommission
      this.notify('Provizija povučena')
    },
    createCampaign({ title, description, goal, days }) {
      this.campaigns.unshift({
        id: this.nextId++,
        title,
        description,
        goal: Number(goal),
        raised: 0,
        daysLeft: Number(days),
        status: 'active',
        myInvestment: 0,
        phases: [{ name: 'Faza 1', amount: Number(goal), status: 'locked' }],
      })
      this.notify('Kampanja stvorena')
    },
    depositRevenue(eth) {
      this.revenuePool += Number(eth)
      this.notify(`Uplaćeno ${eth} ETH u fond provizije`)
    },
  },
})
