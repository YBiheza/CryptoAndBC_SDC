import { network } from "hardhat";
import { formatEther, parseEther } from "viem";

const WALLET = "0xd4f9084a7b4b3a56b62d99d2643d52314f04848a";
const OWNER_3 = "0x24759cD702025719803B01Cd334c0e996798F079";
const EXPLORER_TX = "https://sepolia.etherscan.io/tx/";

async function main() {
  const { viem } = await network.create();
  const publicClient = await viem.getPublicClient();
  const [owner1, owner2] = await viem.getWalletClients();
  const wallet = await viem.getContractAt("MultiSigWallet", WALLET);

  // Отправляем транзакцию, ждём её попадания в блок, печатаем ссылку
  const step = async (label, hashPromise) => {
    const hash = await hashPromise;
    await publicClient.waitForTransactionReceipt({ hash });
    console.log(`${label}: ${EXPLORER_TX}${hash}`);
  };

  // Печатаем состояние предложения
  const state = async (txId) => {
    const [, , , executed, count] = await wallet.read.transactions([txId]);
    console.log(`   tx #${txId}: executed=${executed}, confirmations=${count}`);
  };

  // 1. Пополняем кошелёк
  await step(
    "1. deposit 0.01 ETH",
    owner1.sendTransaction({ to: WALLET, value: parseEther("0.01") }),
  );

  const before = await publicClient.getBalance({ address: OWNER_3 });

  // 2. owner1 предлагает отправить 0.001 ETH на адрес owner3
  await step(
    "2. submit tx #0 (owner1)",
    wallet.write.submitTransaction(
      [OWNER_3, parseEther("0.001"), "0x"],
      { account: owner1.account },
    ),
  );
  await state(0n); // ожидаем: executed=false, confirmations=1

  // 3. owner2 подтверждает, порог 2 достигнут, исполнение автоматически
  await step(
    "3. confirm tx #0 (owner2)",
    wallet.write.confirmTransaction([0n], { account: owner2.account }),
  );
  await state(0n); // ожидаем: executed=true, confirmations=2

  const after = await publicClient.getBalance({ address: OWNER_3 });
  console.log("   owner3 received:", formatEther(after - before), "ETH");

  // 4. Второе предложение, потом отзыв подтверждения
  await step(
    "4. submit tx #1 (owner1)",
    wallet.write.submitTransaction(
      [OWNER_3, parseEther("0.001"), "0x"],
      { account: owner1.account },
    ),
  );
  await step(
    "5. revoke tx #1 (owner1)",
    wallet.write.revokeConfirmation([1n], { account: owner1.account }),
  );
  await state(1n); // ожидаем: executed=false, confirmations=0
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});