import { network } from "hardhat";

// Adresa tokena (iz ispisa deploy.ts) i adresa clana koji prima tokene
const ADRESA_TOKENA = "0x6c4eFEA95126ECB25C9A6C8b2377a4ec63AF12A3";
const ADRESA_CLANA = "0x2DD3D23Ae9c7421dF22930bb63bb0FbC30e09A8f";

const { ethers } = await network.create();
const token = await ethers.getContractAt("RenoFundToken", ADRESA_TOKENA);

const tx = await token.mint(ADRESA_CLANA, 10);
console.log("Transakcija dodjele:", tx.hash);
await tx.wait();

console.log("Saldo clana:", (await token.balanceOf(ADRESA_CLANA)).toString());
