import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { getAddress, parseEther } from "viem";

describe("MultiSigWallet", async function () {
  const { viem } = await network.create(); //local network
  const [owner1, owner2, owner3, stranger] = await viem.getWalletClients(); //3 test accounts
  const addrOf = (client) => getAddress(client.account.address);
    const publicClient = await viem.getPublicClient();

  async function deployWallet() {
    return viem.deployContract("MultiSigWallet", [
      [
        owner1.account.address,
        owner2.account.address,
        owner3.account.address,
      ],
      2n,
    ]);
  }

  describe("Deployment", function () {
    it("sets owners and required confirmations", async function () {
      const wallet = await deployWallet();

      assert.equal(await wallet.read.required(), 2n);
      assert.equal(await wallet.read.isOwner([owner1.account.address]), true);
      assert.equal(await wallet.read.isOwner([owner2.account.address]), true);
      assert.equal(await wallet.read.isOwner([owner3.account.address]), true);

      assert.equal(await wallet.read.isOwner([stranger.account.address]), false);
    });
  });

    describe("Submission", function () {
    it("owner submits a transaction and it is auto-confirmed", async function () {
      const wallet = await deployWallet();

      await viem.assertions.emitWithArgs(
        wallet.write.submitTransaction([
          stranger.account.address,
          parseEther("1"),
          "0x",
        ]),
        wallet,
        "Submission",
        [
          0n,
          owner1.account.address,
          stranger.account.address,
          parseEther("1"),
          "0x",
        ],
      );

      const [to, value, data, executed, confirmationCount] =
        await wallet.read.transactions([0n]);

      assert.equal(to, addrOf(stranger));
      assert.equal(value, parseEther("1"));
      assert.equal(data, "0x");
      assert.equal(executed, false);
      assert.equal(confirmationCount, 1n);
      assert.equal(
        await wallet.read.isConfirmed([0n, owner1.account.address]),
        true,
      );
    });

    it("rejects submission from a non-owner", async function () {
      const wallet = await deployWallet();

      await viem.assertions.revertWithCustomError(
        wallet.write.submitTransaction(
          [stranger.account.address, parseEther("1"), "0x"],
          { account: stranger.account },
        ),
        wallet,
        "NotOwner",
      );
    });


    it('emits Submission with the given recipient', async function () {
        const wallet = await deployWallet();

        await viem.assertions.emitWithArgs(
        wallet.write.submitTransaction([
          owner2.account.address,
          parseEther("1"),
          "0x",
        ]),
        wallet,
        "Submission",
        [
          0n,
          owner1.account.address,
          owner2.account.address,
          parseEther("1"),
          "0x",
        ],
      );
    } )
  });


    it("assigns sequential ids to transactions", async function () {
      const wallet = await deployWallet();

      // Первое предложение: просто создаём, ничего не проверяем
      await wallet.write.submitTransaction([
        stranger.account.address,
        parseEther("1"),
        "0x",
      ]);

      // Второе предложение: проверяем, что его номер равен 1
      await viem.assertions.emitWithArgs(
        wallet.write.submitTransaction([
          stranger.account.address,
          parseEther("2"),
          "0x",
        ]),
        wallet,
        "Submission",
        [
          1n,
          owner1.account.address,
          stranger.account.address,
          parseEther("2"),
          "0x",
        ],
      );
    });

    describe("Confirmation", function () {
        it("rejects a duplicate confirmation", async function () {
            const wallet = await deployWallet();

            // owner1 создаёт предложение и автоматически его подтверждает
            await wallet.write.submitTransaction([
                stranger.account.address,
                parseEther("1"),
                "0x",
            ]);

            // owner1 пытается подтвердить то же предложение ещё раз
            await viem.assertions.revertWithCustomError(
                wallet.write.confirmTransaction([0n]),
                wallet,
                "TransactionAlreadyConfirmed",
            );
        });


        it("rejects confirmation from a non-owner", async function () {
            const wallet = await deployWallet();    

            await wallet.write.submitTransaction([
                owner2.account.address,
                parseEther("1"),
                "0x",
            ]);
                        
            await viem.assertions.revertWithCustomError(
                wallet.write.confirmTransaction([0n], { account: stranger.account }),
                wallet,
                "NotOwner",
            );       
        });

        it("rejects confirmation of a non-existent transaction", async function () {
            const wallet = await deployWallet();    

            await viem.assertions.revertWithCustomError(
                wallet.write.confirmTransaction([5n], { account: owner1.account }),
                wallet,
                "TxNotExists",
            );       
        });

        it('declined revoke without confirmation', async function () {
            const wallet = await deployWallet();   

            await wallet.write.submitTransaction([
                owner1.account.address,
                parseEther("1"),
                "0x",
            ]);
            
            await viem.assertions.revertWithCustomError(
                wallet.write.revokeConfirmation([0n], { account: owner2.account }),
                wallet,
                "TransactionNotConfirmed",
            );
        })
    });

    describe("Deposits", function () {
    it("accepts ETH and emits Deposit", async function () {
      const wallet = await deployWallet();

      await viem.assertions.emitWithArgs(
        owner1.sendTransaction({ to: wallet.address, value: parseEther("1") }),
        wallet,
        "Deposit",
        [owner1.account.address, parseEther("1")],
      );
    });
  });

  describe("Execution", function () {
    it("executes automatically when the threshold is reached", async function () {
      const wallet = await deployWallet();
      await owner1.sendTransaction({ to: wallet.address, value: parseEther("5") });

      // owner1 создаёт предложение: 1 подтверждение из 2
      await wallet.write.submitTransaction([
        stranger.account.address,
        parseEther("1"),
        "0x",
      ]);

      const before = await publicClient.getBalance({
        address: stranger.account.address,
      });

      // owner2 подтверждает: 2 из 2, срабатывает исполнение
      await viem.assertions.emitWithArgs(
        wallet.write.confirmTransaction([0n], { account: owner2.account }),
        wallet,
        "Execution",
        [0n],
      );

      const after = await publicClient.getBalance({
        address: stranger.account.address,
      });
      assert.equal(after - before, parseEther("1"));

      const [to, value, data, executed, confirmationCount] =
        await wallet.read.transactions([0n]);
      assert.equal(executed, true);
      assert.equal(confirmationCount, 2n);
    });

    it("keeps confirmations and emits ExecutionFailure when the call fails", async function () {
      const wallet = await deployWallet(); // на кошельке нет ETH

      await wallet.write.submitTransaction([
        stranger.account.address,
        parseEther("1"),
        "0x",
      ]);

      // порог набран, но платить нечем
      await viem.assertions.emitWithArgs(
        wallet.write.confirmTransaction([0n], { account: owner2.account }),
        wallet,
        "ExecutionFailure",
        [0n],
      );

      const [to, value, data, executed, confirmationCount] =
        await wallet.read.transactions([0n]);
      assert.equal(executed, false);
      assert.equal(confirmationCount, 2n); // подтверждение не потерялось

      // пополняем кошелёк и повторяем исполнение вручную
      await owner1.sendTransaction({ to: wallet.address, value: parseEther("5") });
      await viem.assertions.emitWithArgs(
        wallet.write.executeTransaction([0n]),
        wallet,
        "Execution",
        [0n],
      );
    });

    it("rejects confirmation of an already executed transaction", async function () {
      const wallet = await deployWallet();
      await owner1.sendTransaction({ to: wallet.address, value: parseEther("5") });

      await wallet.write.submitTransaction([
        stranger.account.address,
        parseEther("1"),
        "0x",
      ]);
      await wallet.write.confirmTransaction([0n], { account: owner2.account });

      // предложение исполнено, третий владелец уже опоздал
      await viem.assertions.revertWithCustomError(
        wallet.write.confirmTransaction([0n], { account: owner3.account }),
        wallet,
        "TransactionAlreadyExecuted",
      );
    });
  });

    describe("Revocation", function () {
    it("lets an owner revoke their confirmation", async function () {
      const wallet = await deployWallet();

      await wallet.write.submitTransaction([
        stranger.account.address,
        parseEther("1"),
        "0x",
      ]);

      await viem.assertions.emitWithArgs(
        wallet.write.revokeConfirmation([0n]),
        wallet,
        "Revocation",
        [0n, owner1.account.address],
      );

      const [to, value, data, executed, confirmationCount] =
        await wallet.read.transactions([0n]);
      assert.equal(confirmationCount, 0n);
      assert.equal(
        await wallet.read.isConfirmed([0n, owner1.account.address]),
        false,
      );
    });

    it("does not execute when a confirmation was revoked", async function () {
      const wallet = await deployWallet();
      await owner1.sendTransaction({ to: wallet.address, value: parseEther("5") });

      await wallet.write.submitTransaction([
        stranger.account.address,
        parseEther("1"),
        "0x",
      ]); // owner1: 1/2
      await wallet.write.revokeConfirmation([0n]); // 0/2
      await wallet.write.confirmTransaction([0n], { account: owner2.account }); // 1/2

      const [to, value, data, executed, confirmationCount] =
        await wallet.read.transactions([0n]);
      assert.equal(confirmationCount, 1n);
      assert.equal(executed, false);
    });
  });

});