# AI dnevnik

## T1 — Postavljanje projekta (19.10.2026.)

- Cilj termina: Upoznavanje s AI alatom (Claude)
- Najkorisniji prompt (kopiran u cijelosti): Napravi testni frontend mockup aplikacije
  Pitao me sljedeća pitanja:

1. Smijem li dodati Vue Router, ili ostajem na jednostavnoj navigaciji bez njega?
2. Koji naziv koristim u zaglavlju (npr. Cigla), ili ostaje privremeni?
3. Postoji li već frontend/ (npr. iz predloška), ili ga stvaram od nule?
   Moji odgovori:
4. da. Koristi AGENTS.md kao referencu za stack, ali radimo samo frontend
5. RenoFund
6. od nule

- Što je AI napravio dobro: napravio je mockup frontenda
- Što je AI napravio drugačije nego što sam očekivao: ništa
- Što sam dodao u AGENTS.md: naziv, zajednicu i opis
- Provjera: otvorio sam browser i provjerio kod; nije dodano ništa što nije specificiranou AGENTS.md
- Commit: 19.10.2026.

## T2 — Spajanje walleta s aplikacijom i slanje ETH-a na Sepolia mreži (26.10.2026.)

- Cilj termina: Spojiti aplikaciju s MetaMask walletom na Sepolia mreži, prikazati stvarni balance i omogućiti slanje ETH-a uz log transakcija
- Najkorisniji prompt (kopiran u cijelosti): Trebalo bi sad nadograditi projekt da se može spojiti sa MetaMask walletom.
  Pitao me / predložio sljedeće (prema AGENTS.md prvo plan, tek onda kod):

1. Plan: novi wallet store, bez nove biblioteke (samo window.ethereum), gumb u zaglavlju, mock podaci ostaju
2. Slanje: RENO token još ne postoji na blockchainu pa se ne može stvarno poslati; mogu se stvarno slati samo ETH-i. Želim li to ili lažni prijenos tokena?
3. Log transakcija: MetaMask nema povijest, pa log bilježi samo transakcije poslane iz aplikacije; Etherscan API traži ključ i vanjski servis
   Moji odgovori:
4. Slažem se
5. Ovo 1. sam mislio, da (stvarno slanje ETH-a)
6. Može (log poslanih iz aplikacije)

- Što je AI napravio dobro: spajanje na MetaMask i automatsko prebacivanje na Sepoliju, stvarni balance na profilu, slanje ETH-a preko MetaMaska s validacijom adrese i iznosa (uključujući gas), te log transakcija grupiran po datumu s filterom po statusu
- Što je AI napravio drugačije nego što sam očekivao: prvo spajanje preko window.ethereum nije radilo jer imam instalirano više novčanika; trebalo je prijeći na EIP-6963. Log bilježi samo transakcije poslane nakon njegovog dodavanja, pa starije nisu vidljive
- Što sam dodao u AGENTS.md: ništa
- Provjera: vite build prolazi; u browseru se wallet spojio nakon prelaska na EIP-6963
- Dokaz poslanih transakcija (dopunjeno 30.11.2026.): iz aplikacije sam 26.10.2026. s računa 0xE570863488CC8E33532D5D5d61Abf12aaD8A19B0 na Sepoliji poslao četiri transakcije. Podaci su provjereni na Blockscoutu, sve su uspješne.

| Vrijeme (HR) | Blok     | Primatelj                                  | Iznos      | Transakcija (Etherscan)                                                                                                                                                  |
| ------------ | -------- | ------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 10:11        | 11997000 | 0xB2E15E94817aE53f4aF855402B65D41F5DDD23F3 | 0.0001 ETH | [0xa8f1ac44271d393b0b57d0d2730c8ecff2b541c3f47032e77b77afa2e28270de](https://sepolia.etherscan.io/tx/0xa8f1ac44271d393b0b57d0d2730c8ecff2b541c3f47032e77b77afa2e28270de) |
| 10:12        | 11997005 | 0x48D43A315EfCc7BE3566bD952A3c4C0cf1056fC0 | 0.0001 ETH | [0x8580ffe22a050e5a9fad654ee2620cd00aafa04b6962e315d07f12a830e092d2](https://sepolia.etherscan.io/tx/0x8580ffe22a050e5a9fad654ee2620cd00aafa04b6962e315d07f12a830e092d2) |
| 10:15        | 11997023 | 0x9F667400fD1666E0c5Aa56C3b876300074289A16 | 0.0001 ETH | [0x3757ec67583ca7da20eac55d5982ebc807d4caede25c8b520e5f3e3cd0c8b8bd](https://sepolia.etherscan.io/tx/0x3757ec67583ca7da20eac55d5982ebc807d4caede25c8b520e5f3e3cd0c8b8bd) |
| 10:32        | 11997106 | 0xB2E15E94817aE53f4aF855402B65D41F5DDD23F3 | 0.0001 ETH | [0xa9e8b5d8b58945df58ec84d7716d92a7b76dd8805bea728e9795657e3bdb5389](https://sepolia.etherscan.io/tx/0xa9e8b5d8b58945df58ec84d7716d92a7b76dd8805bea728e9795657e3bdb5389) |

- Commit: 26.10.2026.

## T3 — Specifikacija i recenzija specifikacije (2.11.2026.)

- Cilj termina: Napisati docs/SPEC.md (token RENO + modul Skupljanje sredstava) i kritički je recenzirati
- Recenzija specifikacije: nalazi (brojevi odgovaraju recenziji) i odluke

| Nalaz                                                                                             | Odluka (prihvaćeno / odbijeno)                         | Obrazloženje                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1.1 Nije definirano kako ugovor kampanja dobiva pravo izdavanja (mint "samo vlasnik" vs. Matrica) | prihvaćeno                                             | Prava kontradikcija: bez toga claimTokens ne može raditi. Dodani setCampaignContract (jednom, samo vlasnik), K36 i K37.                                                        |
| 1.2 K35 propisuje da uplatitelj ostane bez tokena kad je ETH već isplaćen                         | prihvaćeno                                             | Kvar je ugrađen kao pravilo i protivi se Opisu. Uvedena rezervacija tokena pri uplati; uplata se odbija ako ne stane (K35 prepravljen).                                        |
| 1.3 "Ukupna količina" nije definirana (optjecaj ili ikad izdano)                                  | prihvaćeno                                             | Granica je na stanje u optjecaju; spaljivanje oslobađa mjesto (K38, K39).                                                                                                      |
| 1.4 / 1.5 Granica roka i "cilj dosegnut" nisu definirani                                          | prihvaćeno                                             | Uplata dok je trenutak < rok; povrat, isplata i preuzimanje kad je trenutak >= rok; cilj dosegnut kad je prikupljeno >= cilj (K40–K43).                                        |
| 2.7 / 2.8 Prisilno poslani ETH i ponovni ulaz (reentrancy)                                        | prihvaćeno                                             | Isplate se računaju iz zabilježenih iznosa, a ne iz salda; stanje se mijenja prije slanja ETH-a (K45–K48).                                                                     |
| 3.2 Vlasnik uplaćuje, isplati sebi i preuzme tokene besplatno                                     | prihvaćeno                                             | Jednostavno rješenje bez nove uloge: vlasnik ne smije uplaćivati (K44).                                                                                                        |
| 3.5 renounceOwnership ostavljen otvoren                                                           | prihvaćeno                                             | Jedan poziv trajno gasi izdavanje i zaključava ETH; onemogućeno (K49).                                                                                                         |
| 3.1 Vlasnik može izdati sebi svih 1 000 000 REN bez uplate                                        | odbijeno (kao ograničenje izdavanja); rizik zabilježen | "Izdaje samo vlasnik" je moja svjesna odluka iz razgovora (pitanje 3). Rezervacija ipak štiti tokene već dugovane uplatiteljima. Preostali rizik zapisan u Otvorena pitanja 5. |
| 3.3 Minimalni cilj kampanje (npr. 1 wei)                                                          | odbijeno                                               | Cilj određuje vlasnik, a investitor ga vidi prije uplate. Svaki prag bio bi proizvoljan, a investitor sam procjenjuje je li kampanja smislena.                                 |
| 3.4 Dvostupanjski prijenos vlasništva                                                             | odbijeno                                               | Dodaje novu funkciju i stanje, a nije traženo odlukom o administratorima. Rizik pogrešne adrese zabilježen u Otvorena pitanja 4.                                               |

- Što je AI napravio dobro: pronašao je stvarne kontradikcije (K35, izdavanje preko ugovora kampanja) koje su bile ugrađene u moju specifikaciju
- Što je AI napravio drugačije nego što sam očekivao: nekoliko nalaza traži moju odluku o pravilima, a ne samo dopunu testova
- Što sam dodao u AGENTS.md: ništa
- Provjera: pročitao sam SPEC.md nakon izmjena i provjerio da prihvaćeni nalazi imaju kriterije

| Kriterij              | Što sam napravio                                         | Očekivano                                                      | Dobiveno (poruka iz testa)                                                   |
| --------------------- | -------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| K1                    | Vlasnik izdao 10 000 REN adresi A                        | Stanje A i ukupna količina 10 000                              | Isto                                                                         |
| K2                    | S računa koji nije vlasnik pozvao mint                   | Pada: "Samo vlasnik smije pozvati"                             | Pada: "Samo vlasnik smije pozvati"                                           |
| K3                    | mint 10 001 REN                                          | Pada: "Iznos prelazi 10000 REN po izdavanju"                   | Pada: "Iznos prelazi 10000 REN po izdavanju"                                 |
| K4                    | Ukupna količina 995 000, mint 10 000                     | Pada: "Prekoracena ukupna kolicina od 1000000 REN"             | Pada: "Prekoracena ukupna kolicina od 1000000 REN"                           |
| K5                    | mint s iznosom 0                                         | Pada: "Iznos mora biti veci od nule"                           | Pada: "Iznos mora biti veci od nule"                                         |
| K6                    | A (10 REN) poslao 4 REN adresi B                         | A 6, B 4                                                       | A 6, B 4                                                                     |
| K7                    | A (3 REN) poslao 4 REN                                   | Pada: "Nedovoljno stanja"                                      | Pada: "Nedovoljno stanja"                                                    |
| K8                    | C (odobrenje 2) pozvao transferFrom za 3                 | Pada: "Nedovoljno odobrenje"                                   | Pada: "Nedovoljno odobrenje"                                                 |
| K9                    | A (10 REN) spalio 4                                      | A 6, ukupna količina 6                                         | A 6, ukupna količina 6                                                       |
| K10                   | A (3 REN) spalio 4                                       | Pada: "Nedovoljno tokena za spaljivanje"                       | Pada: "Nedovoljno tokena za spaljivanje"                                     |
| K11                   | transferOwnership na nultu adresu                        | Pada: "Nova adresa nije valjana"                               | Pada: "Nova adresa nije valjana"                                             |
| K37                   | setCampaignContract dvaput                               | Prvi uspijeva, drugi pada: "Ugovor kampanja je vec postavljen" | Isto                                                                         |
| K38                   | Ukupna količina 1 000 000, A spalio 10, vlasnik izdao 10 | Izdavanje uspijeva, ukupna količina 1 000 000                  | Isto (prije spaljivanja mint pada, nakon uspijeva)                           |
| K39                   | Rezervirano 10 000 uz 990 000 u optjecaju, mint 1        | Pada: "Prekoracena ukupna kolicina od 1000000 REN"             | Pada: "Prekoracena ukupna kolicina od 1000000 REN"                           |
| K49                   | renounceOwnership                                        | Pada: "Odricanje nije dopusteno"                               | Pada: "Odricanje nije dopusteno"                                             |
| K50                   | mint na nultu adresu                                     | Pada: "Adresa nije valjana"                                    | Pada: "Adresa nije valjana"                                                  |
| K12–K36, K40–K48, K51 | Nisam pokretao                                           | Ovise o ugovoru kampanja                                       | Nije provjereno: ugovor kampanja još ne postoji (u contracts/ je samo token) |

- Nalazi: nema odstupanja između očekivanog i dobivenog za 17 provjerenih kriterija, pa nije bilo što ispravljati ni u kodu ni u SPEC.md. Kriteriji kampanje ostaju neprovjereni dok se ne napiše ugovor kampanja.
- Što sam dodao u AGENTS.md: ništa
- Commit: 2.11.2026.

## T4 — Hardhat, testovi i lokalna mreža (16.11.2026.)

### Vježba 4: testovi

- Prompt: nisam koristio novi prompt; testovi tokena (test/RenoFundToken.ts, TypeScript, ESM, `network.connect()`) već postoje, pa sam ih provjerio i povezao sa SPEC.md.
- Testova: 30, prolazi: 30
- Greška AI-ja koju sam uočio: (dopuni sam) — nisam našao novu grešku u ovom koraku.
- Mutacijska provjera: zakomentirao sam require "Iznos prelazi 10000 REN po izdavanju" u mint, pao je test "K3: iznad 10000 po izdavanju" (29 prolazi, 1 pada). Nakon vraćanja requirea opet prolazi svih 30.
- Sljedivost: stupac Test dodan u SPEC.md; K12–K36, K40–K48 i K51 nemaju test jer ugovor kampanja još ne postoji.

### Vježba 4: objava na lokalnoj mreži (16.11.2026.)

- Adresa ugovora: 0x5fbdb2315678afecb367f032d93f642f64180aa3
- Hash transakcije: 0x1aa0c73f67d70f384db3cc2df758904b77dbb744806cefa61bec3bd834194a30
- Blok: #1 (0xd53d86f0bbd46d7a7f3fdf64af7d074dd336efa07356307830b565ace60a9e4a)
- Gas: 1050913 of 1050913
- Zašto objava troši gas, a čitanje salda ne? Objava i svaka promjena stanja moraju se izvršiti i zapisati na svim čvorovima pa se plaćaju, a view čita lokalnu kopiju stanja bez transakcije.
- Zašto je druga transakcija potrošila puno manje gasa od objave? Nisam izvršio drugu transakciju jer token nema administratore (deploy.ts samo objavljuje ugovor); općenito, objava pohranjuje cijeli bytecode ugovora, a poziv funkcije samo mijenja nekoliko vrijednosti stanja.
- Što bi se dogodilo s ugovorom da ugasim npx hardhat node? Lokalni lanac postoji samo u memoriji čvora, pa ugovor i njegovo stanje nestaju i treba ga ponovno objaviti.

## T5 — Pregled koda i sigurnost (23.11.2026.)

- Nalazi AI pregledavaca: 9 nalaza (nijedan visok), vidi docs/SIGURNOST.md. Prihvacen je N1 (setCampaignContract prima i obican racun), ostalih 8 odbijeno s razlogom.
- Usporedba: ruchno sam uocio samo napomenu uz setCampaignContract; AI ju je pretvorio u konkretan niz poziva. AI nije citao testove pa je N7 ("nema testova") bio netocan.
- Sigurnosni testovi: S1-S6 u test/Sigurnost.test.ts. S6 je napadacki test za N1; prije popravka je pao ("Expected transaction to be reverted with reason 'Adresa nije ugovor', but it didn't revert", 35 prolazi, 1 pada), nakon popravka prolazi svih 36 testova. Commitovi: "E5: test S6 (pada)", pa "E5: popravak S6".
- Popravak: u setCampaignContract dodan require(addr.code.length > 0, "Adresa nije ugovor"), na kraju funkcije da K37 zadrzi svoju poruku. Pali su 9 starih testova (Vjezba 4 i S3) jer su kampanju glumili obicni racuni. Odluka: test je bio kriv, a popravak nije preširok, pa kampanju sada glumi adresa pravog ugovora preko hardhat_impersonateAccount. Preostali rizik: vlasnik moze postaviti zlonamjeran ugovor.
- Citanje memorije (scripts/tajne.ts, nakon mint 7, setCampaignContract i reserve 3): slot 2 = 0x7 (totalSupply), slot 3 = 0x52454e4f...08 ("RENO"), slot 4 = 0x52454e...06 ("REN"), slot 5 = adresa vlasnika (Ownable, iako je private), slot 6 = adresa ugovora kampanja, slot 7 = 0x3 (rezervirani tokeni). Slotovi 0 i 1 su prazni jer mappingi cuvaju vrijednosti na izracunatim adresama.
- Zasto ne spremam lozinku, kod za popust ili osobni podatak: svaki cvor ima kopiju memorije pa svatko moze procitati vrijednost cak i kad je varijabla private, a ugovor se poslije objave ne moze obrisati.

## T6 — Objava na Sepolia mreži (30.11.2026.)

- Cilj termina: Objaviti ugovor RenoFundToken na Sepolia mreži bez zapisivanja privatnog ključa u repozitorij
- Keystore: spremljeni SEPOLIA_PRIVATE_KEY i SEPOLIA_RPC_URL (`npx hardhat keystore set`), provjereno s `npx hardhat keystore list`. Ključ sam prvo upisao bez 0x pa sam ga prepisao s `--force`.
- Konfiguracija: u hardhat.config.ts dodana mreža sepolia preko configVariable, pa ključa i RPC adrese nema u datoteci. Kod koji sam zalijepio imao je krivi import (toolboxmocha umjesto toolbox-mocha, "Cannot find module") i mijenjao je solidity postavke; zadržani su 0.8.28 i optimizer. Nakon izmjene prolazi svih 36 testova.
- Skripta za objavu: zalijepljeni kod bio je za ugovor BodoviUdruge (postaviAdministratora), pa je prilagođen za RenoFundToken, a druga transakcija zamijenjena je s mint 100 REN.
- Mreža i račun: sepolia, 0x2DD3D23Ae9c7421dF22930bb63bb0FbC30e09A8f, saldo prije objave 0.01 ETH
- Adresa ugovora: 0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3
- Etherscan: https://sepolia.etherscan.io/address/0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3
- Hash transakcije objave: 0x8a5e656b401a30502c897ebfba6a3da32eb12cb72e91980f7bb14b86371fef9b (uspjela, blok 12242565, gas 7248763)
- Neuspjeli mint: 0xa0e4ea033c6567954120d67e3c1b28d3df3d2eb599930b6865c555b938830879 (blok 12242566, potrošen cijeli limit od 19516 gasa; kasnija procjena za isti poziv bila je 248502)
- Greška AI-ja koju sam uočio: skripta je slala mint odmah nakon jedne potvrde objave, a lokalna proba to nije pokazala. Vjerojatan uzrok: čvor javnog RPC-a koji je procjenjivao gas još nije vidio ugovor.
- Popravak: scripts/dodijeli.ts (prvo nazvan mint.ts) izdaje tokene na već objavljenom ugovoru (bez nove objave); deploy.ts na Sepoliji sada čeka 3 potvrde. Prva verzija popravka čekala je 3 potvrde i lokalno, gdje je skripta zapela, pa lokalno čeka jednu.
- Prva dodjela (100 REN, skripta još nazvana mint.ts): 0xa5712e60648717bb03a262ae306b80ccf38239f9641718bfe361c6eb3fcbb694 (blok 12242587)
- Dodjela skriptom dodijeli.ts (10 REN): 0x80af48ef1b35b1250403d929e3035e8055f6549a37a06b02dc8e1d937dfe0e34 (blok 12242606). Ukupna količina nakon obje dodjele: 110 REN, provjereno preko RPC-a.

### Lokalni čvor (`npx hardhat node`): popis transakcija

Čvor je pokrenut 30.11.2026., a na njemu `scripts/deploy.ts` (`--network localhost`). Podaci su pročitani iz čvora preko RPC-a (http://127.0.0.1:8545). Pošiljatelj obiju transakcija je testni račun 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266.

| Blok | Transakcija          | Hash                                                               | Prima                                                   | Gas (potrošeno / limit) | Status   |
| ---- | -------------------- | ------------------------------------------------------------------ | ------------------------------------------------------- | ----------------------- | -------- |
| #1   | Objava RenoFundToken | 0x243fce15e9cb89acae39ac415247cc205343c6b42188dcae644aeb83a6bfc806 | novi ugovor: 0x5fbdb2315678afecb367f032d93f642f64180aa3 | 1067727 / 1067727       | uspješna |
| #2   | mint 100 REN         | 0xa84135e953ea86f5bfdba19de2cddc23f990fe6913f324b3356b9731bb229876 | ugovor 0x5fbdb2315678afecb367f032d93f642f64180aa3       | 75347 / 75347           | uspješna |

### Transakcija objave na Sepoliji

Podaci za https://sepolia.etherscan.io/tx/0x8a5e656b401a30502c897ebfba6a3da32eb12cb72e91980f7bb14b86371fef9b, pročitani preko RPC-a i uspoređeni sa stranicom na Etherscanu.

| Polje           | Vrijednost                                                    |
| --------------- | ------------------------------------------------------------- |
| Status          | uspjela                                                       |
| Block           | 12242565 (66 potvrda pri provjeri na Etherscanu; broj raste)  |
| From            | 0x2DD3D23Ae9c7421dF22930bb63bb0FbC30e09A8f                    |
| To              | Contract Creation: 0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3 |
| Value           | 0 ETH                                                         |
| Gas Used        | 7248763                                                       |
| Gas Price       | 10 wei (0.00000001 Gwei)                                      |
| Transaction Fee | 72487630 wei (0.00000000007248763 ETH)                        |

Usporedba gasa: lokalno 1067727, na Sepoliji 7248763 (oko 6,8 puta više), iako je ulaz transakcije identičan (u Vježbi 4 bilo je 1050913, prije popravka S6). Očekivanje da će broj biti gotovo isti nije se potvrdilo. Vjerojatan razlog: Sepolia je prema javnim izvorima 6.10.2026. aktivirala nadogradnju Glamsterdam, koja (EIP-8037) poskupljuje stvaranje novog stanja, uključujući spremanje koda ugovora. Dakle gas ovisi i o pravilima mreže, ne samo o kodu.

### Logs i Contract

- Dodjela 10 REN (0x80af48ef1b35b1250403d929e3035e8055f6549a37a06b02dc8e1d937dfe0e34) ima jedan događaj, Transfer: from 0x0000000000000000000000000000000000000000 (stvaranje novih tokena), to 0x2DD3D23Ae9c7421dF22930bb63bb0FbC30e09A8f, value 10.
- Drugog događaja s razlogom dodjele nema: upute su pisane za BodoviUdruge, a RenoFundToken u mint šalje samo ERC-20 Transfer i ne prima razlog.
- Kartica Contract na Etherscanu: status Unverified, prikazan je samo bytecode uz poziv "Verify and Publish".

## Vježba 6: objava na Sepoliji

- Transakcija objave: [0x8a5e656b401a30502c897ebfba6a3da32eb12cb72e91980f7bb14b86371fef9b](https://sepolia.etherscan.io/tx/0x8a5e656b401a30502c897ebfba6a3da32eb12cb72e91980f7bb14b86371fef9b), blok 12242565, gas 7248763, naknada 0.00000000007248763 ETH
- Gas lokalno (Vježba 4): 1050913. Gas na Sepoliji: 7248763. Zašto su isti ili različiti: različiti su. Kod se nakon Vježbe 4 promijenio (popravak S6), ali to je mala razlika: isti današnji kod lokalno troši 1067727, a ulaz transakcije identičan je onom na Sepoliji. Vjerojatan razlog je nadogradnja Glamsterdam na Sepoliji (EIP-8037), koja poskupljuje spremanje koda i stvaranje novog stanja, dok lokalni čvor to ne naplaćuje jednako.
- Događaji u transakciji dodjele: jedan, Transfer od nulte adrese prema 0x2DD3D23Ae9c7421dF22930bb63bb0FbC30e09A8f, 10 REN. RenoFundToken nema vlastiti događaj s razlogom dodjele.
- Greška ili prijedlog AI-ja koji sam odbio: AI-jeva skripta za objavu slala je mint odmah nakon jedne potvrde pa je transakcija na Sepoliji pala (premali limit gasa, 19516). AI je predložio i zasebnu skriptu dodijeli.ts uz brisanje mint.ts; umjesto toga tražio sam da se mint.ts preimenuje i dopuni.
- Verifikacija (30.11.2026.): `npx hardhat --build-profile default verify sourcify --network sepolia 0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3`. Sourcify: exact_match (kod pri objavi i na lancu). Blockscout: verificiran, RenoFundToken, solc 0.8.28, optimizer 200. [Verificirani kod](https://eth-sepolia.blockscout.com/address/0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3?tab=contract). Kartica Contract na Etherscanu provjerena je prije verifikacije.
- balanceOf(0x2DD3D23Ae9c7421dF22930bb63bb0FbC30e09A8f) = 110, a ne 10 kako pise u uputama, jer je racun prije dodjele od 10 REN dobio jos 100 REN (provjereno preko RPC-a).

## Vježba 7: izvoz podataka za sučelje (7.12.2026.)

Skripta `scripts/izvezi-za-sucelje.js` isprobana je u tri slučaja.

### 1. Točni podaci (`--network sepolia`)

```
Zapisano u .../frontend/src/ugovori/RenoFundToken.json:
{
  "adresa": "0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3",
  "chainId": 11155111,
  "blokObjave": 12242565,
  "abi": [ ... skraćeno ... ]
}
```

Blok objave 12242565 isti je kao na Etherscanu (vidi Vježbu 6).

### 2. Pogrešna adresa (zadnja znamenka 3 promijenjena u 4, `--network sepolia`)

```
Error: Na mrezi sepolia (chainId 11155111) nema ugovora na adresi 0x6c4efea95126ecb25c9a6c8b2377a4ec63af12a4.
```

Adresa je u ovoj probi pisana malim slovima. Uz izvorna velika i mala slova skripta stane ranije s porukom `bad address checksum` (provjereno na lokalnoj mreži).

### 3. Bez `--network sepolia`

```
Error: Na mrezi default (chainId 31337) nema ugovora na adresi 0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3.
```

JSON datoteka ostala je nepromijenjena.

### ABI

- U `frontend/src/ugovori/RenoFundToken.json` nalaze se funkcija `balanceOf` i događaj `Transfer`. RenoFundToken nema vlastiti događaj za dodjelu (u uputama `BodoviDodijeljeni`): `mint` šalje `Transfer` s nulte adrese.
- Datoteka ne sadrži privatni ključ ni druge tajne podatke.

### Napomene o AI-ju i problemima

- AI-jeva skripta nije pokušala ponovno objaviti ugovor (nema `deployContract`).
- Umjesto traženog `network.connect()` koristi se `network.create()`, jer je `connect` u Hardhatu 3.21.2 zastario.
- Prvo pokretanje na Sepoliji prekinulo se porukom da nema potvrde transakcije objave, jer je dotadašnji RPC čvor nije vratio. S čvorom `https://ethereum-sepolia-rpc.publicnode.com` izvoz je uspio.

### Sučelje: provjera AI-jeva koda (7.12.2026.)

| Provjera                                                                                        | Rezultat |
| ----------------------------------------------------------------------------------------------- | -------- |
| `import { BrowserProvider, Contract } from 'ethers'`, bez `Web3Provider`                        | vrijedi  |
| Provider i ugovor nisu u `ref`, `reactive` ni storeu                                            | vrijedi  |
| `chainId` se provjerava prije čitanja                                                           | vrijedi  |
| Ugovor za čitanje napravljen je s providerom, ne sa signerom                                    | vrijedi  |
| Adresa i ABI dolaze iz JSON-a (`frontend/src/ugovori/RenoFundToken.json`), nisu prepisani u kod | vrijedi  |

Po popisu nije bilo popravaka.

Greška koja nije na popisu: pri prvom pokretanju u pregledniku pojavilo se `getActivePinia() was called but there was no active Pinia`. Nakon ponovnog pokretanja s `npm run dev -- --force` i osvježavanja stranice sve radi. Vjerojatan uzrok su stari moduli u pregledniku nakon dodavanja `ethers` (nije izravno potvrđeno); kod se nije mijenjao.

### Sučelje: scenariji (točka 12)

**1. Pogrešna mreža:** radi. Nakon odabira druge mreže sučelje prikazuje poruku s očekivanim chainId-em (11155111), a nakon povratka na Sepoliju podaci se vraćaju bez osvježavanja stranice.

**Uloga "administrator":** RenoFundToken nema ulogu administratora, nego samo vlasnika (vidi `docs/SPEC.md`). Sučelje zato prikazuje "Vlasnik" ako je spojena adresa jednaka `owner()`, a inače "Investitor".

**Usporedba s lancem (točka 13):** `balanceOf` na Blockscoutu (Read contract) za isti račun daje isti broj kao sučelje.

**2. i 3. Vlasnički i drugi račun:**

| Račun                    | Uloga u sučelju | REN u sučelju | `balanceOf` na Blockscoutu | Promijenilo se bez osvježavanja |
| ------------------------ | --------------- | ------------- | -------------------------- | ------------------------------- |
| razvojni (0x2DD3…9A8f)   | _upisati_       | _upisati_     | _upisati_                  | –                               |
| drugi (_upisati adresu_) | _upisati_       | _upisati_     | _upisati_                  | _upisati_                       |

### Funkcije u `frontend/src/blockchain.js`

- `otkrijMetaMask`: među novčanicima u pregledniku traži MetaMask (EIP-6963, a kao rezervu `window.ethereum`) i vraća ga, ili `null` ako ga nema.
- `pronadiMetaMask`: pri prvom pozivu pokrene to traženje i zapamti nađeni MetaMask, pa ga kasnije samo vraća.
- `metaMask`: vraća već zapamćeni MetaMask bez novog traženja.
- `dohvatiProvider`: pri prvom pozivu napravi ethersov `BrowserProvider` nad MetaMaskom i zatim vraća isti.
- `resetirajProvider`: zaboravlja stari provider da se nakon promjene mreže napravi novi.
- `ugovorZaCitanje`: vraća ugovor RenoFundToken s adresom i ABI-jem iz JSON-a, spojen na provider bez signera, pa se njime može samo čitati.

## Vježba 7: sučelje, novčanik i čitanje

- Što je AI napisao krivo ili zastarjelo (npr. ethers v5, provider u storeu) i kako sam to našao:
  - Ethers v5 (`Web3Provider`) i provider u storeu nisu se pojavili (provjera po popisu).
  - `blockchain.js` u početku nije uzimao blok objave iz JSON-a. Nađeno usporedbom koda s opisom rasporeda datoteka.
  - `App.vue` je očekivani chainId uvozio izravno iz `blockchain.js` umjesto iz storea. Nađeno istom usporedbom.
  - Mockup je računao 1000 tokena po ETH, a `docs/SPEC.md` kaže 100 (1 REN za 0,01 ETH). Nađeno pri redizajnu sučelja.
  - Prompt za povijest dodjela pretpostavlja vlastiti događaj s razlogom. RenoFundToken ga nema, pa se čita `Transfer` s nulte adrese, a stupca "razlog" nema.
- Pogrešna mreža: što sučelje pokaže: poruku o pogrešnoj mreži s očekivanim chainId-em (11155111) i gumb za prebacivanje na Sepoliju; saldo i uloga se ne prikazuju. Nakon povratka na Sepoliju podaci se vraćaju bez osvježavanja.
- Saldo u sučelju: _upisati_ Saldo na Blockscoutu: _upisati_ (brojevi su jednaki)
- Broj dodjela u tablici: _upisati_ Na Etherscanu: _upisati_ (brojati samo `Transfer` kojima je `from` nulta adresa)
- Zašto čitanje salda ne otvara MetaMask: `balanceOf` je `view` funkcija koju sučelje poziva preko providera (`eth_call`). Ništa se ne mijenja na lancu, ne troši se gas i ne treba potpis. MetaMask se otvara za spajanje računa i za potpisivanje.
- Zašto se događaji čitaju od bloka objave, a ne od bloka 0: javni RPC čvorovi ograničavaju koliko se blokova smije pretražiti odjednom, a prije objave ugovor nije postojao.
