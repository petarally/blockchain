import { ref } from 'vue'

const KLJUC = 'renofund:tema'
export const tema = ref(document.documentElement.dataset.theme || 'light')

function primijeni(nova) {
  tema.value = nova
  document.documentElement.dataset.theme = nova
}

export function promijeniTemu() {
  primijeni(tema.value === 'dark' ? 'light' : 'dark')
  try {
    localStorage.setItem(KLJUC, tema.value)
  } catch (e) {
    // izbor vrijedi samo do osvjezavanja
  }
}

// dok korisnik nije sam izabrao, pratimo postavku racunala
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let izbor = null
  try {
    izbor = localStorage.getItem(KLJUC)
  } catch (err) {
    // bez localStoragea nema spremljenog izbora
  }
  if (!izbor) primijeni(e.matches ? 'dark' : 'light')
})
