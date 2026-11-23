import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

// Sigurnosni testovi napisani iz perspektive napadaca (Vjezba 5).
describe("Sigurnost", () => {

  // Ugovor kampanja jos ne postoji: kampanju glumi adresa pravog ugovora (setCampaignContract
  // trazi ugovor) s kojom test salje transakcije preko impersonacije.
  async function glumiKampanju() {
    const dummy = await ethers.deployContract("RenoFundToken");
    const adresa = await dummy.getAddress();
    await ethers.provider.send("hardhat_setBalance", [adresa, "0x56BC75E2D63100000"]);
    await ethers.provider.send("hardhat_impersonateAccount", [adresa]);
    return ethers.getSigner(adresa);
  }
  async function deploy() {
    const [owner, napadac, a] = await ethers.getSigners();
    const campaign = await glumiKampanju();
    const token = await ethers.deployContract("RenoFundToken");
    return { token, owner, napadac, a, campaign };
  }

  const SAMO_VLASNIK = "Samo vlasnik smije pozvati";
  const NIJE_OVLASTEN = "Ugovor kampanja nije ovlasten";

  it("S1: napadac ne moze izdavati tokene ni postaviti ugovor kampanja", async () => {
    const { token, napadac } = await deploy();
    await expect(token.connect(napadac).mint(napadac.address, 1)).to.be.revertedWith(SAMO_VLASNIK);
    await expect(token.connect(napadac).setCampaignContract(napadac.address)).to.be.revertedWith(SAMO_VLASNIK);
    expect(await token.campaignContract()).to.equal(ethers.ZeroAddress);
    expect(await token.balanceOf(napadac.address)).to.equal(0n);
  });

  it("S2: napadac ne moze preuzeti vlasnistvo", async () => {
    const { token, owner, napadac } = await deploy();
    await expect(token.connect(napadac).transferOwnership(napadac.address)).to.be.revertedWith(SAMO_VLASNIK);
    expect(await token.owner()).to.equal(owner.address);
  });

  it("S3: napadac ne moze mijenjati rezervirane tokene", async () => {
    const { token, owner, napadac, campaign } = await deploy();
    // prije postavljanja ugovora kampanja
    await expect(token.connect(napadac).reserve(1)).to.be.revertedWith(NIJE_OVLASTEN);
    await token.connect(owner).setCampaignContract(campaign.address);
    await token.connect(campaign).reserve(10);
    // nakon postavljanja: ni napadac ni vlasnik nisu ugovor kampanja
    await expect(token.connect(napadac).release(10)).to.be.revertedWith(NIJE_OVLASTEN);
    await expect(token.connect(owner).release(10)).to.be.revertedWith(NIJE_OVLASTEN);
    expect(await token.reservedTokens()).to.equal(10n);
  });

  it("S4: napadac ne moze potrositi tudje tokene bez odobrenja", async () => {
    const { token, owner, napadac, a } = await deploy();
    await token.connect(owner).mint(a.address, 10);
    await expect(token.connect(napadac).transferFrom(a.address, napadac.address, 1)).to.be.revertedWith(
      "Nedovoljno odobrenje",
    );
    expect(await token.balanceOf(a.address)).to.equal(10n);
  });

  it("S5: vlasnik ne moze spaliti tudje tokene niti se odreci vlasnistva", async () => {
    const { token, owner, a } = await deploy();
    await token.connect(owner).mint(a.address, 10);
    // burn spaljuje samo tokene pozivatelja (vlasnik nema nijedan)
    await expect(token.connect(owner).burn(1)).to.be.revertedWith("Nedovoljno tokena za spaljivanje");
    expect(await token.balanceOf(a.address)).to.equal(10n);
    await expect(token.connect(owner).renounceOwnership()).to.be.revertedWith("Odricanje nije dopusteno");
    expect(await token.owner()).to.equal(owner.address);
  });

  it("S6: vlasnik ne moze postaviti obican racun kao ugovor kampanja", async () => {
    // Napad: vlasnik postavi vlastiti racun kao "ugovor kampanja", pozove release da
    // ponisti rezervacije uplatitelja i izda tokene mint-om bez limita od 10 000.
    const { token, owner } = await deploy();
    await expect(token.connect(owner).setCampaignContract(owner.address)).to.be.revertedWith("Adresa nije ugovor");
    expect(await token.campaignContract()).to.equal(ethers.ZeroAddress);
    await expect(token.connect(owner).release(0)).to.be.revertedWith("Ugovor kampanja nije ovlasten");
  });
});
