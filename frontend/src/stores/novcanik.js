import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { ZeroAddress, getAddress } from 'ethers'
import {
  ADRESA_UGOVORA,
  BLOK_OBJAVE,
  OCEKIVANI_CHAIN_ID,
  dohvatiProvider,
  metaMask,
  pronadiMetaMask,
  resetirajProvider,
  ugovorZaCitanje,
} from '../blockchain'

const CHAIN_ID_HEX = '0x' + OCEKIVANI_CHAIN_ID.toString(16)

const SEPOLIA_PARAMS = {
  chainId: CHAIN_ID_HEX,
  chainName: 'Sepolia',
  nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://rpc.sepolia.org'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
}

// najveci raspon blokova po upitu kad cvor odbije cijeli raspon
const KORAK_BLOKOVA = 5000

// pamtimo odjavu da se racun ne vrati sam nakon osvjezavanja
const KLJUC_ODJAVE = 'renofund:odjavljen'
let odjavljen = false

function zapamtiOdjavu(vrijednost) {
  odjavljen = vrijednost
  try {
    if (vrijednost) localStorage.setItem(KLJUC_ODJAVE, '1')
    else localStorage.removeItem(KLJUC_ODJAVE)
  } catch (e) {
    // bez localStoragea odjava vrijedi samo do osvjezavanja
  }
}

try {
  odjavljen = localStorage.getItem(KLJUC_ODJAVE) === '1'
} catch (e) {
  // localStorage nije dostupan
}

export const useNovcanikStore = defineStore('novcanik', () => {
  // samo obicni podaci, nikad ethers objekti
  const adresa = ref('')
  const chainId = ref(null) // number
  const saldo = ref(null) // REN (bigint), null dok nije ocitan
  const ethSaldo = ref(null) // wei (bigint), null dok nije ocitan
  const jeVlasnik = ref(false)
  const dodjele = ref([]) // { clan, iznos, blok, hash, indeks }, najnovije prvo
  const stanjeDodjela = ref('') // '', 'ucitava', 'ok' ili 'greska'
  const greska = ref('')
  const imaMetaMask = ref(null) // null = jos trazimo
  const spajanje = ref(false)

  const spojen = computed(() => !!adresa.value)
  const krivaMreza = computed(() => spojen.value && chainId.value !== OCEKIVANI_CHAIN_ID)

  let zadnjiZahtjev = 0
  let slusa = false

  function ocisti() {
    saldo.value = null
    ethSaldo.value = null
    jeVlasnik.value = false
    dodjele.value = []
    stanjeDodjela.value = ''
  }

  // dodjela (mint) je Transfer s nulte adrese; ugovor nema vlastiti dogadaj ni razlog
  async function citajDodjele(zahtjev) {
    stanjeDodjela.value = 'ucitava'
    try {
      const token = ugovorZaCitanje()
      const filter = token.filters.Transfer(ZeroAddress)
      let dogadaji
      try {
        dogadaji = await token.queryFilter(filter, BLOK_OBJAVE, 'latest')
      } catch (e) {
        // javni cvorovi ogranicavaju raspon, pa citamo u dijelovima
        dogadaji = []
        const zadnji = await dohvatiProvider().getBlockNumber()
        for (let od = BLOK_OBJAVE; od <= zadnji; od += KORAK_BLOKOVA) {
          if (zahtjev !== zadnjiZahtjev) return
          const doBloka = Math.min(od + KORAK_BLOKOVA - 1, zadnji)
          dogadaji.push(...(await token.queryFilter(filter, od, doBloka)))
        }
      }
      if (zahtjev !== zadnjiZahtjev) return
      dodjele.value = dogadaji
        .map((d) => ({
          clan: d.args.to,
          iznos: d.args.value.toString(),
          blok: d.blockNumber,
          hash: d.transactionHash,
          indeks: d.index,
        }))
        .sort((a, b) => b.blok - a.blok || b.indeks - a.indeks)
      stanjeDodjela.value = 'ok'
    } catch (e) {
      if (zahtjev !== zadnjiZahtjev) return
      console.error('citanje dodjela nije uspjelo', e)
      dodjele.value = []
      stanjeDodjela.value = 'greska'
    }
  }

  // prvo provjeri mrezu, tek onda cita saldo i ulogu
  async function osvjezi() {
    const ethereum = metaMask()
    if (!ethereum) return
    // rezultat starijeg poziva ne smije prepisati noviji
    const zahtjev = ++zadnjiZahtjev
    greska.value = ''
    try {
      const mreza = Number(await ethereum.request({ method: 'eth_chainId' }))
      if (zahtjev !== zadnjiZahtjev) return
      chainId.value = mreza
      if (!adresa.value || mreza !== OCEKIVANI_CHAIN_ID) return ocisti()

      const racun = adresa.value
      const ugovor = ugovorZaCitanje()
      const [ren, eth, vlasnik] = await Promise.all([
        ugovor.balanceOf(racun),
        dohvatiProvider().getBalance(racun),
        ugovor.owner(),
      ])
      if (zahtjev !== zadnjiZahtjev) return
      saldo.value = ren
      ethSaldo.value = eth
      jeVlasnik.value = getAddress(vlasnik) === getAddress(racun)
      // povijest ima vlastitu obradu greske, da ne obrise saldo i ulogu
      await citajDodjele(zahtjev)
    } catch (e) {
      if (zahtjev !== zadnjiZahtjev) return
      console.error('citanje nije uspjelo', e)
      ocisti()
      greska.value = 'Ne mogu očitati podatke s lanca'
    }
  }

  function postaviRacun(racuni) {
    const novi = racuni[0] ? getAddress(racuni[0]) : ''
    if (novi !== adresa.value) ocisti()
    adresa.value = novi
  }

  function slusajPromjene(ethereum) {
    if (slusa) return
    slusa = true
    ethereum.on('accountsChanged', (racuni) => {
      if (odjavljen) return
      postaviRacun(racuni)
      osvjezi()
    })
    ethereum.on('chainChanged', (id) => {
      resetirajProvider()
      chainId.value = Number(id)
      ocisti()
      osvjezi()
    })
  }

  async function pripremi() {
    const ethereum = await pronadiMetaMask()
    imaMetaMask.value = !!ethereum
    if (ethereum) slusajPromjene(ethereum)
    return ethereum
  }

  // tiho vrati vec odobren racun (bez MetaMask prozora)
  async function init() {
    const ethereum = await pripremi()
    if (!ethereum || odjavljen) return
    try {
      postaviRacun(await ethereum.request({ method: 'eth_accounts' }))
      await osvjezi()
    } catch (e) {
      greska.value = 'Ne mogu pročitati stanje novčanika'
    }
  }

  async function spoji() {
    greska.value = ''
    spajanje.value = true
    try {
      const ethereum = await pripremi()
      if (!ethereum) {
        greska.value = 'MetaMask nije pronađen'
        return
      }
      const racuni = await ethereum.request({ method: 'eth_requestAccounts' })
      zapamtiOdjavu(false)
      postaviRacun(racuni)
      await osvjezi()
    } catch (e) {
      console.error('spajanje nije uspjelo', e)
      greska.value = e?.code === 4001 ? 'Spajanje je odbijeno u MetaMasku' : 'Spajanje nije uspjelo'
    } finally {
      spajanje.value = false
    }
  }

  async function odjavi() {
    zapamtiOdjavu(true)
    zadnjiZahtjev++ // citanje koje je jos u tijeku vise se ne primjenjuje
    adresa.value = ''
    greska.value = ''
    ocisti()
    try {
      await metaMask()?.request({
        method: 'wallet_revokePermissions',
        params: [{ eth_accounts: {} }],
      })
    } catch (e) {
      // stariji MetaMask nema ovu metodu; aplikacija je svejedno odjavljena
    }
  }

  async function prebaciNaSepoliju() {
    greska.value = ''
    const ethereum = metaMask()
    try {
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: CHAIN_ID_HEX }],
      })
    } catch (e) {
      // 4902: mreza nije dodana u MetaMask
      if (e?.code === 4902) {
        try {
          await ethereum.request({ method: 'wallet_addEthereumChain', params: [SEPOLIA_PARAMS] })
        } catch (e2) {
          greska.value = 'Dodavanje Sepolia mreže nije uspjelo'
        }
      } else if (e?.code === 4001) {
        greska.value = 'Promjena mreže je odbijena'
      } else {
        greska.value = 'Promjena mreže nije uspjela'
      }
    }
  }

  return {
    adresa,
    chainId,
    saldo,
    ethSaldo,
    jeVlasnik,
    dodjele,
    stanjeDodjela,
    greska,
    imaMetaMask,
    spajanje,
    ocekivaniChainId: OCEKIVANI_CHAIN_ID,
    adresaUgovora: ADRESA_UGOVORA,
    spojen,
    krivaMreza,
    init,
    spoji,
    odjavi,
    osvjezi,
    prebaciNaSepoliju,
  }
})
