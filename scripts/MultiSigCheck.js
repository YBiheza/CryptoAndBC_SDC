import { network } from "hardhat";
import { formatEther } from "viem";

const WALLET = "0xd4f9084a7b4b3a56b62d99d2643d52314f04848a";
const OWNER_3 = "0x24759cD702025719803B01Cd334c0e996798F079";

async function main() {
  const { viem } = await network.create();
  const publicClient = await viem.getPublicClient();
  const wallet = await viem.getContractAt("MultiSigWallet", WALLET);

  for (const id of [0n, 1n]) {
    const [to, value, , executed, count] = await wallet.read.transactions([id]);
    console.log(
      `tx #${id}: to=${to}, value=${formatEther(value)} ETH, executed=${executed}, confirmations=${count}`,
    );
  }

  console.log(
    "wallet balance:",
    formatEther(await publicClient.getBalance({ address: WALLET })),
    "ETH",
  );
  console.log(
    "owner3 balance:",
    formatEther(await publicClient.getBalance({ address: OWNER_3 })),
    "ETH",
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});