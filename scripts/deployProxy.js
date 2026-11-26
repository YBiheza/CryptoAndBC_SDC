
import hre from "hardhat";
import { upgrades } from "@openzeppelin/hardhat-upgrades/viem";
import { getAddress, parseEther } from "viem";

const IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

async function main() {
    const connection = await hre.network.create();
    const upgradesApi = await upgrades(hre, connection);    
    const publicClient = await connection.viem.getPublicClient();
    const [deployer] = await connection.viem.getWalletClients();

    
    console.log("Network:", connection.networkName);
    console.log("Deployer:", deployer.account.address);

    const token = await upgradesApi.deployProxy(
        "MyToken1",
        [parseEther("1000000")],
        { kind: "uups", initializer: "initialize"}
    );

    const proxyAddress = token.address;
    const slotValue = await publicClient.getStorageAt({
        address: proxyAddress,
        slot: IMPLEMENTATION_SLOT,
    });
    if (!slotValue) {
        throw new Error("Implementation slot is empty");
    }

    const implementationAddress = getAddress("0x" + slotValue.slice(26));

    console.log("V1 Proxy deployed!");
    console.log("Proxy address:", proxyAddress);
    console.log("Implementation (V1):   ", implementationAddress);


    console.log("Owner:", await token.read.owner());
    console.log(
        "Total supply:",
        (await token.read.totalSupply()).toString()
    );

    console.log("name():                ", await token.read.name());
    console.log("symbol():              ", await token.read.symbol());
    console.log("owner():               ", await token.read.owner());
    console.log(
        "balanceOf(deployer):   ",
        await token.read.balanceOf([deployer.account.address]),
    );
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
