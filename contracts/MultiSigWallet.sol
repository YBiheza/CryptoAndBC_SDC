// SPDX-License-Identifier: MIT
pragma solidity 0.8.34;

contract MultiSigWallet {
    //we need to deefine owners
    address[] public owners;
    mapping(address => bool) public isOwner;
    uint256 public required;

    // transaction structure
    struct Transaction {
        address to;
        uint256 value;
        bytes data;
        bool executed;
        uint256 confirmationCount;
    }

    Transaction[] public transactions; //all our transactions

    //does the owner confirm the transaction
    mapping(uint256 => mapping(address => bool)) public isConfirmed;



    event Deposit(address indexed sender, uint256 amount);
    event Submission(uint256 indexed txId, address indexed owner, address indexed to, uint256 value, bytes data);
    event Confirmation(uint256 indexed txId, address indexed owner);
    event Revocation(uint256 indexed txId, address indexed owner);
    event Execution(uint256 indexed txId);
    event ExecutionFailure(uint256 indexed txId);



    error NotOwner();
    error TxNotExists();
    error TransactionAlreadyExecuted();
    error TransactionNotConfirmed();
    error TransactionAlreadyConfirmed();
    error ZeroAddress();
    error NoUniqueOwner();
    error MoreOwnerRequire();
    error InvalidAmountSignatures();
    error NoEnoughConfirmations();




    //modificators
    modifier onlyOwner() {
        if (!isOwner[msg.sender]) revert NotOwner();
        _;
    }

    modifier txExists(uint256 _txId) {
        if(_txId >= transactions.length) revert TxNotExists();
        _;
    }
//
    modifier notExecuted(uint256 _txId) {
        if(transactions[_txId].executed) revert TransactionAlreadyExecuted();
        _;
    }

    modifier notConfirmed(uint256 _txId) {
        if(isConfirmed[_txId][msg.sender]) revert TransactionAlreadyConfirmed();
        _;
    }
//
    constructor(address[] memory _owners, uint256 _required) {
        if (_owners.length <= 0) revert MoreOwnerRequire();
        if (_required <= 0 || _required > _owners.length) revert InvalidAmountSignatures();

        for (uint256 i = 0; i < _owners.length; i++) {
            address owner = _owners[i];
            if(owner == address(0)) revert ZeroAddress();
            if(isOwner[owner]) revert NoUniqueOwner();

            isOwner[owner] = true;
            owners.push(owner);
        }

        required = _required;
    }

    function submitTransaction(
        address _to,
        uint256 _value,
        bytes calldata _data
    ) external onlyOwner returns (uint256 txId) {
        txId = transactions.length;

        transactions.push(
            Transaction({
                to: _to,
                value: _value,
                data: _data,
                executed: false,
                confirmationCount: 0
            })
        );

        emit Submission(txId, msg.sender, _to, _value, _data);

        confirmTransaction(txId);
    }

    function confirmTransaction(uint256 _txId)
        public
        onlyOwner
        txExists(_txId)
        notExecuted(_txId)
        notConfirmed(_txId)
    {
        isConfirmed[_txId][msg.sender] = true;
        transactions[_txId].confirmationCount += 1;

        emit Confirmation(_txId, msg.sender);

        if (transactions[_txId].confirmationCount >= required) {
            executeTransaction(_txId);
        }
    }

    function executeTransaction(uint256 _txId)
        public
        onlyOwner
        txExists(_txId)
        notExecuted(_txId)
    {
        Transaction storage txn = transactions[_txId];
        if(txn.confirmationCount < required) revert NoEnoughConfirmations();

        txn.executed = true;

        (bool success, ) = txn.to.call{value: txn.value}(txn.data);

        if (success) {
            emit Execution(_txId);
        } else {
            txn.executed = false;
            emit ExecutionFailure(_txId);
        }
    }

    function revokeConfirmation(uint256 _txId)
        external
        onlyOwner
        txExists(_txId)
        notExecuted(_txId)
    {
        if(!isConfirmed[_txId][msg.sender]) revert TransactionNotConfirmed();

        isConfirmed[_txId][msg.sender] = false;
        transactions[_txId].confirmationCount -= 1;

        emit Revocation(_txId, msg.sender);
    }

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }
}