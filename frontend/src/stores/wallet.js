// Slanje ETH-a i log transakcija. Racun, mrezu i saldo daje novcanik.js.
import { watch } from 'vue'
import { defineStore } from 'pinia'
import { metaMask } from '../blockchain'
import { useNovcanikStore } from './novcanik'

// wei -> ETH string, odrezano na 6 decimala
export function formatWei(wei) {
  const base = 10n ** 18n
  return `${wei / base}.${(wei % base).toString().padStart(18, '0').slice(0, 6)}`
}

// log poslanih transakcija cuvamo po adresi racuna; localStorage moze biti nedostupan
const txKey = (address) => `renofund:txs:${address.toLowerCase()}`

function readTxs(address) {
  try {
    const raw = localStorage.getItem(txKey(address))
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch (e) {
    return []
  }
}

function writeTxs(address, txs) {
  try {
    localStorage.setItem(txKey(address), JSON.stringify(txs))
  } catch (e) {
    // log ostaje samo u memoriji
  }
}

const watching = new Set()
let pratimRacun = false

export const useWalletStore = defineStore('wallet', {
  state: () => ({
    sending: false,
    sendError: '',
    txs: [], // { hash, from, to, value (wei), sentAt, status: 'pending' | 'confirmed' | 'failed' | 'unknown' }
    lastHash: null, // zadnja transakcija poslana u ovoj sesiji
  }),

  getters: {
    lastTx: (s) => s.txs.find((t) => t.hash === s.lastHash) ?? null,
  },

  actions: {
    // log prati racun odabran u novcaniku
    init() {
      if (pratimRacun) return
      pratimRacun = true
      const novcanik = useNovcanikStore()
      watch(
        () => novcanik.adresa,
        () => {
          this.lastHash = null
          this.loadTxs()
        },
        { immediate: true },
      )
    },

    // salje pravi (Sepolia) ETH na zadanu adresu preko MetaMaska
    async sendEth(to, amountEth) {
      this.sendError = ''
      to = String(to).trim()
      amountEth = String(amountEth).trim().replace(',', '.')

      const novcanik = useNovcanikStore()
      const from = novcanik.adresa
      if (!novcanik.spojen) return this.fail('Prvo spoji novcanik')
      if (novcanik.krivaMreza) return this.fail('Prebaci se na Sepolia mrezu')
      if (!/^0x[0-9a-fA-F]{40}$/.test(to)) return this.fail('Neispravna adresa primatelja')
      if (to.toLowerCase() === from.toLowerCase())
        return this.fail('Ne mozes poslati sam sebi')
      if (!/^\d+(\.\d{1,18})?$/.test(amountEth)) return this.fail('Neispravan iznos')

      const [whole, frac = ''] = amountEth.split('.')
      const wei = BigInt(whole) * 10n ** 18n + BigInt(frac.padEnd(18, '0'))
      if (wei <= 0n) return this.fail('Iznos mora biti veci od 0')
      if (novcanik.ethSaldo === null) return this.fail('Stanje racuna jos nije ocitano')

      this.sending = true
      try {
        // iznos + procijenjeni gas ne smiju prelaziti balans
        const balance = novcanik.ethSaldo
        const gasCost = await this.estimateGasCost(from, to)
        if (wei + gasCost > balance) {
          const max = balance > gasCost ? balance - gasCost : 0n
          return this.fail(`Nedovoljno sredstava. Maksimalno mozes poslati ${formatWei(max)} ETH (uz gas)`)
        }
        const hash = await metaMask().request({
          method: 'eth_sendTransaction',
          params: [{ from, to, value: '0x' + wei.toString(16) }],
        })
        this.addTx({ hash, from, to, value: wei.toString() })
        return true
      } catch (e) {
        console.error('slanje nije uspjelo', e)
        this.sendError =
          e?.code === 4001 ? 'Transakcija je odbijena u MetaMasku' : 'Slanje nije uspjelo'
      } finally {
        this.sending = false
      }
    },

    // najveci iznos koji se moze poslati uz rezervu za gas; null ako se ne moze izracunati
    async maksimalniIznos(to) {
      this.sendError = ''
      const novcanik = useNovcanikStore()
      if (novcanik.ethSaldo === null || novcanik.krivaMreza) return null
      try {
        const gas = await this.estimateGasCost(novcanik.adresa, to || novcanik.adresa)
        const max = novcanik.ethSaldo > gas ? novcanik.ethSaldo - gas : 0n
        const iznos = formatWei(max) // odrezano na 6 decimala, dakle nikad previse
        if (Number(iznos) > 0) return iznos
        this.sendError = 'Nema dovoljno ETH-a ni za gas'
      } catch (e) {
        this.sendError = 'Ne mogu procijeniti gas'
      }
      return null
    },

    // gas * cijena gasa u wei, s 20% rezerve jer se cijena do potvrde moze promijeniti
    async estimateGasCost(from, to) {
      let gas = 21000n
      try {
        const est = await metaMask().request({
          method: 'eth_estimateGas',
          params: [{ from, to, value: '0x0' }],
        })
        gas = BigInt(est)
      } catch (e) {
        // ostaje 21000 (cijena obicnog prijenosa)
      }
      const price = BigInt(await metaMask().request({ method: 'eth_gasPrice' }))
      return (gas * price * 12n) / 10n
    },

    fail(msg) {
      this.sendError = msg
      return false
    },

    loadTxs() {
      const { adresa } = useNovcanikStore()
      this.txs = adresa ? readTxs(adresa) : []
      // nepotvrdene provjeri ponovno (mozda su u medjuvremenu potvrdene)
      this.txs
        .filter((t) => t.status === 'pending' || t.status === 'unknown')
        .forEach((t) => this.watchTx(t.hash))
    },

    addTx({ hash, from, to, value }) {
      this.txs.unshift({ hash, from, to, value, sentAt: Date.now(), status: 'pending' })
      this.lastHash = hash
      writeTxs(useNovcanikStore().adresa, this.txs)
      this.watchTx(hash)
    },

    setTxStatus(hash, status) {
      const tx = this.txs.find((t) => t.hash === hash)
      if (!tx) return
      tx.status = status
      writeTxs(useNovcanikStore().adresa, this.txs)
    },

    // ceka potvrdu transakcije (do ~2 min), pa osvjezi balans
    async watchTx(hash) {
      if (watching.has(hash)) return
      watching.add(hash)
      try {
        for (let i = 0; i < 60; i++) {
          await new Promise((r) => setTimeout(r, 2000))
          const receipt = await metaMask().request({
            method: 'eth_getTransactionReceipt',
            params: [hash],
          })
          if (receipt) {
            this.setTxStatus(hash, receipt.status === '0x1' ? 'confirmed' : 'failed')
            await useNovcanikStore().osvjezi()
            return
          }
        }
        this.setTxStatus(hash, 'unknown')
      } catch (e) {
        this.setTxStatus(hash, 'unknown')
      } finally {
        watching.delete(hash)
      }
    },
  },
})
