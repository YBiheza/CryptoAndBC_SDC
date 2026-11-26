// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./MyToken1.sol";

contract MyToken2 is MyToken1 {

    function version() public pure returns (string memory) {
        return "V2";
    }
}