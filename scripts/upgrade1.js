import hre from "hardhat";
import { formatEther, getAddress } from "viem";
import { upgrades } from "@openzeppelin/hardhat-upgrades/viem";

const PROXY_ADDRESS = "0x9Fb6761605d3647d028aEE59877b10e204bF95Ed";
const RECIPIENT = "0xa01B5C65c717f48061e2F36b882Ff0AEEd3311ca";

const IMPLEMENTATION_SLOT =
  "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

async function main() {
  const connection = await hre.network.create();
  const upgradesApi = await upgrades(hre, connection);
  const publicClient = await connection.viem.getPublicClient();
  const [owner] = await connection.viem.getWalletClients();
  const proxy = PROXY_ADDRESS;

  const getImpl = async () => {
    const v = await publicClient.getStorageAt({ address: proxy, slot: IMPLEMENTATION_SLOT });
    if (!v) {
        throw new Error("Implementation slot is empty");
    }

    return getAddress("0x" + v.slice(26));
  };

  const balances = async (token) => ({
    owner: formatEther(await token.read.balanceOf([owner.account.address])),
    recipient: formatEther(await token.read.balanceOf([RECIPIENT])),
    totalSupply: formatEther(await token.read.totalSupply()),
  });

  const tokenV1 = await connection.viem.getContractAt("MyToken1", proxy);
  console.log("Implementation before:", await getImpl());
  console.log("Balances before:", await balances(tokenV1));

  await upgradesApi.upgradeProxy(proxy, "MyToken2");

  const tokenV2 = await connection.viem.getContractAt("MyToken2", proxy);
  console.log("Implementation after: ", await getImpl());
  console.log("Balances after: ", await balances(tokenV2));
  console.log("version():", await tokenV2.read.version());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});