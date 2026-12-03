import hardhatToolboxViemPlugin from "@nomicfoundation/hardhat-toolbox-viem";
import { configVariable, defineConfig } from "hardhat/config";
//import "@nomicfoundation/hardhat-toolbox-viem";
//import { defineConfig } from "hardhat/config";
import hardhatUpgrades from "@openzeppelin/hardhat-upgrades/viem";

export default defineConfig({
  plugins: [hardhatToolboxViemPlugin, hardhatUpgrades],
  solidity: {
  profiles: {
    default: {
      version: "0.8.34",
      settings: {
        optimizer: {
          enabled: true,
          runs: 200,
        },
      },
    },
    production: {
      version: "0.8.34",
      settings: {
        optimizer: {
          enabled: true,
          runs: 200,
        },
      },
    },
  },
},
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    localhost: {
      type: "http",
      chainType: "l1",
      url: "http://127.0.0.1:8545",
      accounts: "remote",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      url: configVariable("SEPOLIA_RPC_URL"),
      accounts: [
        configVariable("SEPOLIA_PRIVATE_KEY"),
        configVariable("SEPOLIA_PRIVATE_KEY_2"),
      ],
    },
  },
  verify: {
    etherscan: {
      apiKey: configVariable("ETHERSCAN_API_KEY"),
    },
  },
});
