import { network } from "hardhat";

const OWNER_3 = "0x24759cD702025719803B01Cd334c0e996798F079";

async function main() {
  const { viem, networkName } = await network.create();
  const [owner1, owner2] = await viem.getWalletClients();

  console.log("Deploying MultiSigWallet to:", networkName);
  console.log("Owner 1:", owner1.account.address);
  console.log("Owner 2:", owner2.account.address);
  console.log("Owner 3:", OWNER_3);

  const wallet = await viem.deployContract("MultiSigWallet", [
    [owner1.account.address, owner2.account.address, OWNER_3],
    2n,
  ]);

  console.log("MultiSigWallet deployed to:", wallet.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});