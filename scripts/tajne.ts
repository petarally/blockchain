import { network } from "hardhat";

const { ethers } = await network.connect();
const [vlasnik, campaign] = await ethers.getSigners();
const token = await ethers.deployContract("RenoFundToken");
await token.mint(vlasnik.address, 7);
await token.setCampaignContract(campaign.address);
await token.connect(campaign).reserve(3);
const adresa = await token.getAddress();

// Citamo sirovu memoriju ugovora, slot po slot (private ne stiti od citanja)
for (let slot = 0; slot < 8; slot++) {
  const vrijednost = await ethers.provider.getStorage(adresa, slot);
  console.log(`slot ${slot}: ${vrijednost}`);
}
console.log(
  ethers.toUtf8String(
    "0x52454e4f00000000000000000000000000000000000000000000000000000008",
  ),
);
