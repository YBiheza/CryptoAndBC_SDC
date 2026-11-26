import { network } from "hardhat";
import { parseEther } from "viem";

async function main() {
  const { viem, networkName } = await network.create();

  console.log("Deploying contract to:", networkName);

  const myToken = await viem.deployContract("MyToken", [
    parseEther("1000000"),
  ]);

  console.log("MyToken deployed to:", myToken.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});