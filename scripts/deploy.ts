import { network } from "hardhat";

const { ethers, networkName } = await network.create();
const [vlasnik] = await ethers.getSigners();

console.log("Mreza:", networkName, "| racun:", vlasnik.address);
console.log(
  "Saldo:",
  ethers.formatEther(await ethers.provider.getBalance(vlasnik.address)),
  "ETH",
);

const token = await ethers.deployContract("RenoFundToken");
console.log("Transakcija objave:", token.deploymentTransaction()?.hash);
// Na lokalnoj mrezi blok nastaje samo uz transakciju, pa tamo cekamo jednu potvrdu.
await token.deploymentTransaction()?.wait(networkName === "sepolia" ? 3 : 1);

const adresa = await token.getAddress();
console.log("Token objavljen na adresi:", adresa);

const tx = await token.mint(vlasnik.address, 100);
await tx.wait();
console.log("Izdano 100 REN vlasniku, transakcija:", tx.hash);

if (networkName === "sepolia") {
  console.log("Etherscan:", `https://sepolia.etherscan.io/address/${adresa}`);
}
