// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract RealMoneyContract {
    address public owner;
    uint256 public loanCounter;
    
    struct Loan {
        uint256 id;
        address borrower;
        uint256 amount;
        bool approved;
        bool funded;
    }
    
    mapping(uint256 => Loan) public loans;
    
    event LoanCreated(uint256 loanId, uint256 amount);
    event LoanApproved(uint256 loanId);
    event LoanFunded(uint256 loanId, uint256 amount, address borrower);
    event CompanyDeposit(uint256 amount);
    
    constructor() payable {
        owner = msg.sender;
        loanCounter = 0;
    }
    
    // Déposer des ETH réels dans le contrat
    function depositToCompany() public payable {
        require(msg.sender == owner, "Only owner");
        emit CompanyDeposit(msg.value);
    }
    
    // Voir le solde ETH réel du contrat
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    function createLoan(uint256 amount) public {
        loanCounter++;
        loans[loanCounter] = Loan(loanCounter, msg.sender, amount, false, false);
        emit LoanCreated(loanCounter, amount);
    }
    
    function approveLoan(uint256 loanId) public {
        require(msg.sender == owner, "Only owner");
        loans[loanId].approved = true;
        emit LoanApproved(loanId);
    }
    
    // Financer avec de vrais ETH
    function fundLoan(uint256 loanId) public {
        require(msg.sender == owner, "Only owner");
        require(loans[loanId].approved, "Not approved");
        require(!loans[loanId].funded, "Already funded");
        require(address(this).balance >= loans[loanId].amount, "Not enough ETH");
        
        uint256 amount = loans[loanId].amount;
        loans[loanId].funded = true;
        
        // Transférer les vrais ETH à l'emprunteur
        payable(loans[loanId].borrower).transfer(amount);
        
        emit LoanFunded(loanId, amount, loans[loanId].borrower);
    }
    
    function getLoanCount() public view returns (uint256) {
        return loanCounter;
    }
    
    // Fonction pour recevoir des ETH
    receive() external payable {
        emit CompanyDeposit(msg.value);
    }
}