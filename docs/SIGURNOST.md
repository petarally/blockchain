# Sigurnosni pregled: RenoFundToken (RENO / REN)

Pregledana datoteka: contracts/RenoFund.sol (ugovor kampanja jos ne postoji). Redci se odnose na tu datoteku.

| # | Provjera | Rezultat | Napomena |
|---|---|---|---|
| P1 | Za svaku funkciju koja mijenja stanje: tko je smije pozvati? Odgovara li to matrici ovlasti u SPEC-u? | U redu | mint (33): vlasnik ili ugovor kampanja; setCampaignContract (47), transferOwnership (72): samo vlasnik; reserve (55), release (63): samo ugovor kampanja (modifier onlyCampaign, 19); renounceOwnership (68): nitko; burn (82), transfer (87), transferFrom (96): svaki imatelj. Odgovara matrici. |
| P2 | Postoji li funkcija koja mijenja stanje, a nema nikakvu provjeru pozivatelja? Je li to namjerno? | U redu, namjerno | burn, transfer, approve, transferFrom nemaju provjeru uloge: svaki imatelj upravlja samo svojim tokenima (SPEC: Prenosivost, Trosenje). |
| P3 | Koristi li ugovor igdje tx.origin? | U redu | Ne koristi se; ovlasti idu preko msg.sender. |
| P4 | Provjeravaju li se svi ulazi: nulta adresa, 0, najveci iznos, duljina teksta? | U redu (uz napomenu) | mint (36-37): nulta adresa i 0; setCampaignContract (49): nulta adresa; transferOwnership (74): nulta adresa; transfer/approve na nultu adresu odbija OpenZeppelin. Nema tekstualnih ulaza. Napomena: setCampaignContract je do popravka primao i obican racun (N1); sada provjerava addr.code.length > 0. |
| P5 | Moze li netko zaobici pravilo preko naslijedene funkcije? | U redu | transfer i transferFrom nadjacani s porukama (87, 96); renounceOwnership uvijek pada (68); transferOwnership nadjacan s provjerom vlasnika (72); approve je namjerno otvoren. Test S2, S4, S5. |
| P6 | Ima li blok unchecked ili verziju Solidityja ispod 0.8? | U redu | pragma ^0.8.24, kompajler 0.8.28, nema unchecked. |
| P7 | Ima li petlju preko niza koji raste? | Ne odnosi se | Nema petlji. |
| P8 | Ima li ugovor tajnu ili osobni podatak u varijabli? | U redu | Samo salda, odobrenja, ukupna kolicina, vlasnik, adresa ugovora kampanja, rezervirani tokeni. Sve se moze procitati (scripts/tajne.ts). |
| P9 | Emitira li svaka promjena ovlasti dogadaj? | U redu | transferOwnership emitira OwnershipTransferred (OpenZeppelin _transferOwnership); setCampaignContract emitira CampaignContractSet (51). |
| P10 | Sto se dogodi ako vlasnik izgubi kljuc ili pozove renounceOwnership? | Prihvaceni rizik | renounceOwnership pada (K49). Gubitak kljuca: izdavanje i otvaranje kampanja prestaju, vidi SPEC (Gubitak kljuca). |

## Nalazi AI pregledavaca

Pregled je napravio novi agent bez povijesti razgovora, s promptom iz vjezbe. Njegovi nalazi su trijazirani; nijedan nije proglasen visokim. Prihvacen je N1, ostali su odbijeni.

| # | Nalaz | Ozbiljnost (AI) | Odluka | Razlog | Test |
|---|---|---|---|---|---|
| N1 | setCampaignContract prima i obican racun (EOA); vlasnik moze postaviti svoj racun, pozvati release i mint bez limita od 10 000 pa uplatitelji ostaju bez rezerviranih tokena | srednja | Prihvacen (djelomicno) | Napad je moguc i dokazan testom S6 koji je pao prije popravka. Popravak: require(addr.code.length > 0, "Adresa nije ugovor") u setCampaignContract. Preostali rizik: vlasnik i dalje moze postaviti zlonamjeran ugovor; to je povjerenje u vlasnika koje SPEC vec prihvaca (Otvorena pitanja 5). | S6 |
| N2 | Rezervacija jednog uplatitelja moze zauzeti cijelu granicu od 1 000 000 REN | srednja | Odbijen | Vec zapisano u SPEC-u (Otvorena pitanja 3). Vrijedi tek kad postoji ugovor kampanja (contribute), a napad trazi oko 10 000 ETH zakljucanih. Ne mogu napisati test dok ugovor kampanja ne postoji. | - |
| N3 | Zabrana uplate vlasnika (K44) zaobilazi se drugom adresom ili promjenom vlasnika | informativno | Odbijen | Odnosi se na buduci ugovor kampanja i istovjetan je prihvacenom riziku 5 iz SPEC-a. Provjera ostaje samo kao zastita od greske. | - |
| N4 | Limit od 10 000 REN ne ogranicava vlasnika (100 poziva) | informativno | Odbijen | Namjerno i zapisano u SPEC-u (Odluke o tokenu, Ukupna kolicina; Otvorena pitanja 5). | - |
| N5 | mint za ugovor kampanja nije vezan uz rezervaciju | informativno | Odbijen | Odnosi se na buduci claimTokens (redoslijed release pa mint); provjerit cu ga kad se pise ugovor kampanja. Postojeci testovi: "ugovor kampanja izdaje bez limita od 10000", K39. | - |
| N6 | Poruka K35 nece doci iz tokena nego iz contribute | informativno | Odbijen | Nije sigurnosni problem nego raspodjela provjera izmedu ugovora; rjesava se u ugovoru kampanja. | - |
| N7 | reserve, release i mint iz ugovora kampanja nemaju testove | niska | Odbijen | Netocno: testovi postoje u test/RenoFundToken.ts ("reserve pada za pozivatelja koji nije ugovor kampanja", "reserve pada iznad ukupne granice", "release pada za nevlasnika kampanja i za vise od rezerviranog", "ugovor kampanja izdaje bez limita od 10000", testovi setCampaignContract). AI nije citao testove. | postojeci |
| N8 | Poznati ERC-20 problem s promjenom odobrenja (approve 5, pa 3) | informativno | Odbijen | Opce svojstvo ERC-20 standarda i nije zahtjev SPEC-a; korisnik moze prvo postaviti 0. | - |
| N9 | Jednokoracni prijenos vlasnistva | informativno | Odbijen | Vec prihvaceno u SPEC-u (Otvorena pitanja 4). | - |

Kako sam se odlucio: N1 je jedini nalaz koji se moze pokazati napadackim testom bez buduceg ugovora kampanja. Redoslijed: test S6 napisan i commitan dok pada (E5: test S6 (pada)), zatim popravak u setCampaignContract. Provjera adrese je zadnja u funkciji da poruka za vec postavljen ugovor (K37) ostane ista. Ostali testovi (S1-S5) potvrduju da se zastita drzi. Nakon popravka padalo je 9 starih testova jer su kampanju glumili obicni racuni; test je bio kriv, a ne popravak, pa sada kampanju glumi adresa pravog ugovora (impersonacija).

Usporedba s ruchnim pregledom: sam sam uocio napomenu uz setCampaignContract (EOA); AI ju je razradio u konkretniji napad (N1) koji sam procijenio jacim nego sto sam ocekivao. AI nije vidio testove pa je N7 netocan.
