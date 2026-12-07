// Izvozi podatke o objavljenom ugovoru za sucelje. Samo cita s lanca, nista ne objavljuje.
// Pokretanje: npx hardhat run scripts/izvezi-za-sucelje.js --network sepolia
import { mkdir, writeFile } from "node:fs/promises";
import { artifacts, network } from "hardhat";

// Vrijednosti iz README-a
const NAZIV_UGOVORA = "RenoFundToken";
const ADRESA = "0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3";
const HASH_OBJAVE =
  "0x8a5e656b401a30502c897ebfba6a3da32eb12cb72e91980f7bb14b86371fef9b";

const { ethers, networkName } = await network.create();
const chainId = Number((await ethers.provider.getNetwork()).chainId);
const mreza = `${networkName} (chainId ${chainId})`;

if ((await ethers.provider.getCode(ADRESA)) === "0x") {
  throw new Error(`Na mrezi ${mreza} nema ugovora na adresi ${ADRESA}.`);
}

const potvrda = await ethers.provider.getTransactionReceipt(HASH_OBJAVE);
if (potvrda === null) {
  throw new Error(`Na mrezi ${mreza} nema potvrde transakcije ${HASH_OBJAVE}.`);
}
if (potvrda.status !== 1) {
  throw new Error(`Transakcija objave ${HASH_OBJAVE} nije uspjela.`);
}
if (
  potvrda.contractAddress === null ||
  ethers.getAddress(potvrda.contractAddress) !== ethers.getAddress(ADRESA)
) {
  throw new Error(
    `Transakcija objave nije stvorila ugovor ${ADRESA}, nego: ${potvrda.contractAddress}.`,
  );
}

const { abi } = await artifacts.readArtifact(NAZIV_UGOVORA);
const podaci = {
  adresa: ADRESA,
  chainId,
  blokObjave: potvrda.blockNumber,
  abi,
};

const mapa = new URL("../frontend/src/ugovori/", import.meta.url);
const datoteka = new URL(`${NAZIV_UGOVORA}.json`, mapa);
const sadrzaj = JSON.stringify(podaci, null, 2) + "\n";

await mkdir(mapa, { recursive: true });
await writeFile(datoteka, sadrzaj);

console.log(`Zapisano u ${datoteka.pathname}:`);
console.log(sadrzaj);
