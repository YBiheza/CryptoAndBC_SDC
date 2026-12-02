//const { expect } = require("chai");
import { network } from "hardhat";
import { parseEther } from "viem";
import { expect } from "chai";
import { describe, it } from "node:test";
//const { ethers } = require("hardhat");


/*describe("MyToken", function () {

    
  async function deployToken() {
    const { viem } = await network.create();

    const publicClient = await viem.getPublicClient();
    const walletClients = await viem.getWalletClients();

    const [owner, account2] = walletClients;

    const initialSupply = parseEther("1000000");

    const token = await viem.deployContract("MyToken", [
      initialSupply,
    ]);

    const tokenAsAccount2 = await viem.getContractAt(
      "MyToken",
      token.address,
      { client: { wallet: account2 } }
    );

    return {
      viem,
      publicClient,
      owner,
      account2,
      token,
      tokenAsAccount2,
      initialSupply,
    };
  }

  async function expectRevert(action) {
    let reverted = false;

    try {
      await action();
    } catch (error) {
      reverted = true;
    }

    expect(reverted).to.equal(true);
  }

    it("Should deploy with correct initial supply", async function () {

        const { token, owner, initialSupply } = await deployToken();

        const balance = await token.read.balanceOf([
        owner.account.address,
        ]);

        expect(balance).to.equal(initialSupply);
    });

     it("Should allow the owner to mint new tokens", async function () {
    const { token, account2 } = await deployToken();

    const amount = parseEther("500");

    await token.write.mint([
      account2.account.address,
      amount,
    ]);

    const balance = await token.read.balanceOf([
      account2.account.address,
    ]);

    expect(balance).to.equal(amount);
  });

  it("Should transfer tokens between accounts", async function () {
    const { token, account2 } = await deployToken();

    const amount = parseEther("100");

    await token.write.transfer([
      account2.account.address,
      amount,
    ]);

    const balance = await token.read.balanceOf([
      account2.account.address,
    ]);

    expect(balance).to.equal(amount);
  });

  it("Should allow transferFrom after approval", async function () {
    const { token, tokenAsAccount2, owner, account2 } =
      await deployToken();

    const amount = parseEther("200");

    await token.write.approve([
      account2.account.address,
      amount,
    ]);

    await tokenAsAccount2.write.transferFrom([
      owner.account.address,
      account2.account.address,
      amount,
    ]);

    const balance = await token.read.balanceOf([
      account2.account.address,
    ]);

    expect(balance).to.equal(amount);
  });

  it("Should revert when transferring more tokens than available", async function () {
    const { token, account2, initialSupply } =
      await deployToken();

    await expectRevert(() =>
      token.write.transfer([
        account2.account.address,
        initialSupply + 1n,
      ])
    );
  });

  it("Should revert when a non-owner tries to mint tokens", async function () {
    const { tokenAsAccount2, account2 } = await deployToken();

    await expectRevert(() =>
      tokenAsAccount2.write.mint([
        account2.account.address,
        parseEther("100"),
      ])
    );
  });
});*/