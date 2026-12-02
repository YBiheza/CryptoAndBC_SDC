### 1. The Contract Design and How It Enforces Multi-Signature Approval

The smart contract is designed as a **2-of-3 Multi-Signature Wallet**. It means that the wallet has three owners, but at least two of them must approve a transaction before it will be executed.

The contract provides four main operations:

**1. Submit**

The `submit` operation allows an owner to create a new transaction proposal. The contract checks whether the caller is one of the registered owners. If the check passes, a new transaction is created and assigned a unique transaction ID (`txId`). The contract also emits a `Submission` event.

**2. Confirm**

The `confirm` operation allows an owner to approve an existing transaction. Before recording the confirmation, the contract checks that the transaction exists, has not been executed, and has not already been confirmed by the same owner.

If all conditions are satisfied, the confirmation is recorded and the confirmation counter is increased by one. A `Confirmation` event is emitted.

**3. Execute**

The `execute` operation allows an owner to execute a transaction after it has received at least two confirmations. The contract checks that the required number of confirmations has been reached and that the transaction has not already been executed.

Before making the external call, the contract marks the transaction as executed by setting `executed = true`. This helps prevent the same transaction from being executed more than once. After that, the contract performs the requested operation and emits an `Execution` event.

**4. Revoke**

The `revoke` operation allows an owner to withdraw their previous confirmation. This is only possible if the transaction has not yet been executed and the owner has previously confirmed it.

When a confirmation is revoked, the confirmation is removed and the counter is decreased by one. A `Revocation` event is emitted.

Overall, the contract ensures that important wallet operations require approval from at least two out of three owners. This reduces the risk of unauthorized transactions and makes the wallet more secure.

### 2. How to Deploy and Interact with the Contract

The project uses **Hardhat 3** as its development and deployment environment. It also uses Viem to interact with the Ethereum network.

**Deployment configuration**

The `hardhat.config.ts` file contains the main project configuration. It specifies Solidity compiler version 0.8.34.

The project includes simulated Hardhat networks, a local network (`localhost`), and the Sepolia test network.

For Sepolia, the configuration uses an RPC URL and two private keys stored in configuration variables.

**Deployment process**

The deployment is performed using the `MultiSigDeploy.js` script.

First, the contract is compiled using Hardhat. Then, the deployment script connects to the selected network and retrieves two wallet accounts using Viem.

The third owner's address is specified directly in the deployment script.

The script deploys the `MultiSigWallet` contract and passes two constructor arguments:

- An array containing the three owner addresses.
- The required number of confirmations, which is set to 2.

After successful deployment, the script prints the contract address to the console. This address can be used for future interactions with the wallet.

To deploy the contract to Sepolia, the following commands can be used:

```bash
npx hardhat compile
npx hardhat run <path-to-MultiSigDeploy.js> --network sepolia --build-profile production
```

**Interacting with the contract**

After deployment, the owners can interact with the contract using its address and ABI (Application Binary Interface).

They can call the contract's main functions:

- `submit` to create a transaction proposal.
- `confirm` to approve a transaction.
- `execute` to execute a transaction after receiving at least two confirmations.
- `revoke` to withdraw a previous confirmation before execution.

Each operation that changes the contract's state requires a blockchain transaction and a gas fee.

The contract also emits events that make it possible to track important actions, such as transaction submissions, confirmations, revocations, and executions.