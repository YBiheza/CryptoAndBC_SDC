## Deployment steps

#### Setup

    npm install
    npx hardhat keystore set SEPOLIA_RPC_URL
    npx hardhat keystore set SEPOLIA_PRIVATE_KEY

#### Compile

    npx hardhat build

#### Deploy V1 behind a UUPS proxy (scripts/deployProxy.js)

npx hardhat run scripts/deployProxy.js --network sepolia

The script calls deployProxy("[1 contract name]", [1,000,000 tokens], { kind: "uups", initializer: "initialize" }). It deploys the 1 implementation, deploys the proxy and calls initialize through it, so that the name, symbol, owner and initial supply are stored in the proxy.

Proxy address: 0x9Fb6761605d3647d028aEE59877b10e204bF95Ed
1 implementation address: [from .openzeppelin/sepolia.json]

#### Mint and transfer through the proxy (scripts/interact.ts)

    npx hardhat run scripts/interact1.js --network sepolia

The owner mints 500 MTK to itself, then transfers 100 MTK to a second MetaMask account.

Mint tx: https://sepolia.etherscan.io/tx/0x8f133951933954c3c43eef8b089e3acc679d2cc3872839c462763171d4875849
Transfer tx: https://sepolia.etherscan.io/tx/0xdee4a8e070e69d06f699482fdb629ae0ddb201c8f459244f88d34ff0183d3c40

Balances after: owner 1,000,400 MTK, recipient 100 MTK, total supply 1,000,500 MTK.

#### Upgrade the proxy to V2 (scripts/upgrade1.js)

    npx hardhat run scripts/upgrade1.js --network sepolia

The script calls upgradeProxy(proxy, "[2 contract name]"). The plugin first checks that 2 is storage-compatible with V1, deploys the 2 implementation and sends upgradeToAndCall to the proxy, which can only be done by the owner (_authorizeUpgrade is onlyOwner).

Upgrade tx: [full link to 0x1e177a85…]
V2 implementation address: 0x8F51eCb41faE7decD25DBEAe6C1D6cd02c3Caadc

#### Validation
The same script reads the data through the unchanged proxy address:

balances before and after the upgrade are identical (1,000,400 / 100 / 1,000,500 MTK);
version() returns "V2".