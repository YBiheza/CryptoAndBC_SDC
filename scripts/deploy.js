//import hre from "hardhat";

/**const { ethers } = require("hardhat");

async function main() {

    const [deployer] = await ethers.getSigners();
    console.log("Deploying contract with account:", deployer.address);

    const MyToken = await ethers.getContractFactory("MyToken");
    const myToken = await MyToken.deploy(ethers.parseEther("1000000"));

    await myToken.waitForDeployment();

    console.log("MyToken deployed to:", myToken.target);

}


main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});*/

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