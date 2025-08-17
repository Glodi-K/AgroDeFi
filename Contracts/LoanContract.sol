// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract SimpleLoan {
    uint256 public loanCount;
    address public owner;
    
    struct Loan {
        uint256 amount;
        address borrower;
        bool approved;
    }
    
    mapping(uint256 => Loan) public loans;
    
    event LoanCreated(uint256 loanId, uint256 amount);
    event LoanApproved(uint256 loanId);
    
    constructor() {
        owner = msg.sender;
        loanCount = 0;
    }
    
    function createLoan(uint256 _amount) public {
        loanCount++;
        loans[loanCount] = Loan(_amount, msg.sender, false);
        emit LoanCreated(loanCount, _amount);
    }
    
    function approveLoan(uint256 _loanId) public {
        require(msg.sender == owner, "Only owner");
        loans[_loanId].approved = true;
        emit LoanApproved(_loanId);
    }
    
    function getLoanCount() public view returns (uint256) {
        return loanCount;
    }
}
