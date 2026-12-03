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
npx hardhat test
npx hardhat run scripts/MultiSigDeploy.js --network sepolia
npx hardhat verify --network sepolia --constructor-args-path constructor-args.js 0xd4f9084a7b4b3a56b62d99d2643d52314f04848a
```

**Interacting with the contract**

After deployment, the owners can interact with the contract using its address

They can call the contract's main functions:

- `submit` to create a transaction proposal.
- `confirm` to approve a transaction.
- `execute` to execute a transaction after receiving at least two confirmations.
- `revoke` to withdraw a previous confirmation before execution.

Each operation that changes the contract's state requires a blockchain transaction and a gas fee.

The contract also emits events that make it possible to track important actions, such as transaction submissions, confirmations, revocations, and executions.

### 3. Security considerations and potential vulnerabilities you addressed

**Multi-signature protection**

The 2-of-3 multi-signature mechanism reduces the risk associated with a single compromised or lost private key. A transaction cannot be executed with only one owner's approval. At least two out of three owners must confirm it. This also allows the wallet to remain operational if one owner loses access to their key.

However, the mechanism does not protect the wallet if two owner keys are compromised.

**Access control**

The contract uses access control checks to ensure that only registered owners can perform wallet operations. This prevents unauthorized users from submitting transaction proposals, confirming transactions, or revoking confirmations.

**Prevention of Duplicate Confirmations**

The contract prevents an owner from confirming the same transaction more than once. If an owner has already confirmed a proposal, another confirmation from the same owner is rejected.

This prevents the confirmation count from being artificially increased and ensures that the required approval threshold is reached through confirmations from different owners.

**Transaction State Validation**

The contract checks the state of each transaction before performing an operation. It verifies that a transaction exists and has not already been executed before allowing further confirmations or execution.

It also prevents owners from revoking confirmations after a transaction has been executed. These checks help maintain the correct transaction state and prevent invalid or repeated operations.

**Protection Against Re-entrancy**

Before making an external call to execute a transaction, the contract marks it as executed by setting executed = true.

This is important because an external call may interact with another contract, which could potentially attempt to call back into the wallet. Updating the transaction state before the external call helps prevent the same transaction from being executed again during such an interaction.

**Confirmation Revocation**

The contract allows an owner to revoke their confirmation before a transaction is executed. This provides flexibility if an owner changes their mind or notices a potential problem with a proposal.

The contract checks that the owner has previously confirmed the transaction and that it has not yet been executed. The confirmation count is then decreased accordingly.