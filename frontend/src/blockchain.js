// Veza s lancem. Ethers i MetaMask objekti zive u obicnim varijablama modula,
// ne u ref/reactive ni u Pinia storeu (Vueov proxy ih kvari).
import { BrowserProvider, Contract } from 'ethers'
import token from './ugovori/RenoFundToken.json'

export const OCEKIVANI_CHAIN_ID = token.chainId
export const ADRESA_UGOVORA = token.adresa
export const BLOK_OBJAVE = token.blokObjave // od njega se citaju dogadaji

const METAMASK_RDNS = 'io.metamask'

let ethereum = null // MetaMaskov EIP-1193 provider
let provider = null // ethers BrowserProvider nad njim

// trazi MetaMask medu novcanicima koji se najave preko EIP-6963;
// ako ga nema, probaj window.ethereum (samo ako se predstavlja kao MetaMask)
function otkrijMetaMask(timeout = 500) {
  return new Promise((resolve) => {
    const gotovo = (p) => {
      window.removeEventListener('eip6963:announceProvider', onAnnounce)
      clearTimeout(timer)
      resolve(p)
    }
    const onAnnounce = (event) => {
      if (event.detail?.info?.rdns === METAMASK_RDNS) gotovo(event.detail.provider)
    }
    const timer = setTimeout(() => {
      const legacy = window.ethereum
      gotovo(legacy?.providers?.find((p) => p.isMetaMask) ?? (legacy?.isMetaMask ? legacy : null))
    }, timeout)
    window.addEventListener('eip6963:announceProvider', onAnnounce)
    window.dispatchEvent(new Event('eip6963:requestProvider'))
  })
}

export async function pronadiMetaMask() {
  if (!ethereum) ethereum = await otkrijMetaMask()
  return ethereum
}

// vraca vec pronadeni MetaMask (null dok pronadiMetaMask() ne uspije)
export function metaMask() {
  return ethereum
}

export function dohvatiProvider() {
  if (!provider) provider = new BrowserProvider(ethereum)
  return provider
}

// BrowserProvider pamti mrezu, pa nakon promjene mreze treba novi
export function resetirajProvider() {
  provider = null
}

// ugovor samo za citanje: s providerom, bez signera
export function ugovorZaCitanje() {
  return new Contract(token.adresa, token.abi, dohvatiProvider())
}
