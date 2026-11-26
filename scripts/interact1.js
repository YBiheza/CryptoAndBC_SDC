import hre from "hardhat";
import { formatEther, parseEther } from "viem";

const PROXY_ADDRESS = "0x9Fb6761605d3647d028aEE59877b10e204bF95Ed";
const RECIPIENT = "0xa01B5C65c717f48061e2F36b882Ff0AEEd3311ca";

const EXPLORER_TX = "https://sepolia.etherscan.io/tx/";

async function main() {
  const connection = await hre.network.create();
  const publicClient = await connection.viem.getPublicClient();
  const [owner] = await connection.viem.getWalletClients();

  const token = await connection.viem.getContractAt(
    "MyToken1",
    PROXY_ADDRESS,
  );

  const show = async (label) => {
    const ownerBal = await token.read.balanceOf([owner.account.address]);
    const recipientBal = await token.read.balanceOf([RECIPIENT]);
    console.log(`--- ${label} ---`);
    console.log("owner balance:    ", formatEther(ownerBal), "MTK");
    console.log("recipient balance:", formatEther(recipientBal), "MTK");
    console.log("totalSupply:      ", formatEther(await token.read.totalSupply()), "MTK");
  };

  await show("Before");

  // 1) mint: выпускаем 500 токенов себе (вызывать может только owner)
  const mintHash = await token.write.mint([owner.account.address, parseEther("500")]);
  await publicClient.waitForTransactionReceipt({ hash: mintHash });
  console.log("mint tx:    ", EXPLORER_TX + mintHash);

  // 2) transfer: отправляем 100 токенов на второй аккаунт
  const transferHash = await token.write.transfer([
    RECIPIENT,
    parseEther("100"),
  ]);
  await publicClient.waitForTransactionReceipt({ hash: transferHash });
  console.log("transfer tx:", EXPLORER_TX + transferHash);

  await show("After");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});