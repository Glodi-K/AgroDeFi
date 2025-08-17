// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract InvestmentReturnContract {
    address public owner;
    uint256 public totalFunds;
    uint256 public loanCounter;
    uint256 public investmentCounter;
    
    struct Investment {
        uint256 id;
        address investor;
        uint256 amount;
        uint256 interestRate; // en pourcentage (ex: 5 = 5%)
        uint256 timestamp;
        uint256 duration; // durée en mois
        bool active;
        bool returned; // si le retour a été payé
    }
    
    struct Loan {
        uint256 id;
        address borrower;
        uint256 amount;
        uint256 interestRate;
        uint256 duration; // durée en mois
        bool approved;
        bool funded;
        bool repaid; // si le prêt a été remboursé
        uint256 timestamp;
    }
    
    mapping(uint256 => Investment) public investments;
    mapping(uint256 => Loan) public loans;
    mapping(address => uint256[]) public investorInvestments; // liste des investissements par investisseur
    mapping(address => uint256) public investorBalances;
    
    event InvestmentMade(uint256 investmentId, address investor, uint256 amount, uint256 interestRate, uint256 duration);
    event LoanCreated(uint256 loanId, address borrower, uint256 amount, uint256 interestRate, uint256 duration);
    event LoanApproved(uint256 loanId);
    event LoanFunded(uint256 loanId, uint256 amount, address borrower);
    event LoanRepaid(uint256 loanId, uint256 amount, uint256 interest);
    event InvestmentReturned(uint256 investmentId, address investor, uint256 principal, uint256 interest);
    
    constructor() payable {
        owner = msg.sender;
        totalFunds = 10000; // 10,000$ initial
        loanCounter = 0;
        investmentCounter = 0;
    }
    
    // Investir avec durée spécifiée
    function invest(uint256 interestRate, uint256 durationMonths) public payable {
        require(msg.value > 0, "Investment must be positive");
        require(interestRate >= 3 && interestRate <= 15, "Interest rate between 3-15%");
        require(durationMonths >= 6 && durationMonths <= 60, "Duration between 6-60 months");
        
        investmentCounter++;
        investments[investmentCounter] = Investment({
            id: investmentCounter,
            investor: msg.sender,
            amount: msg.value,
            interestRate: interestRate,
            timestamp: block.timestamp,
            duration: durationMonths,
            active: true,
            returned: false
        });
        
        totalFunds += msg.value;
        investorBalances[msg.sender] += msg.value;
        investorInvestments[msg.sender].push(investmentCounter);
        
        emit InvestmentMade(investmentCounter, msg.sender, msg.value, interestRate, durationMonths);
    }
    
    // Créer une demande de prêt avec durée
    function createLoan(uint256 amount, uint256 interestRate, uint256 durationMonths) public {
        require(amount > 0, "Amount must be positive");
        require(interestRate >= 5 && interestRate <= 20, "Interest rate between 5-20%");
        require(durationMonths >= 6 && durationMonths <= 36, "Duration between 6-36 months");
        
        loanCounter++;
        loans[loanCounter] = Loan({
            id: loanCounter,
            borrower: msg.sender,
            amount: amount,
            interestRate: interestRate,
            duration: durationMonths,
            approved: false,
            funded: false,
            repaid: false,
            timestamp: block.timestamp
        });
        
        emit LoanCreated(loanCounter, msg.sender, amount, interestRate, durationMonths);
    }
    
    // Approuver un prêt
    function approveLoan(uint256 loanId) public {
        require(msg.sender == owner, "Only owner");
        require(loans[loanId].id != 0, "Loan does not exist");
        require(!loans[loanId].approved, "Already approved");
        
        loans[loanId].approved = true;
        emit LoanApproved(loanId);
    }
    
    // Financer un prêt approuvé
    function fundLoan(uint256 loanId) public {
        require(msg.sender == owner, "Only owner");
        require(loans[loanId].approved, "Not approved");
        require(!loans[loanId].funded, "Already funded");
        require(totalFunds >= loans[loanId].amount, "Insufficient funds");
        
        uint256 amount = loans[loanId].amount;
        totalFunds -= amount;
        loans[loanId].funded = true;
        
        payable(loans[loanId].borrower).transfer(amount);
        
        emit LoanFunded(loanId, amount, loans[loanId].borrower);
    }
    
    // Rembourser un prêt (emprunteur)
    function repayLoan(uint256 loanId) public payable {
        require(loans[loanId].borrower == msg.sender, "Not your loan");
        require(loans[loanId].funded, "Loan not funded");
        require(!loans[loanId].repaid, "Already repaid");
        
        uint256 principal = loans[loanId].amount;
        uint256 interest = (principal * loans[loanId].interestRate * loans[loanId].duration) / (100 * 12);
        uint256 totalRepayment = principal + interest;
        
        require(msg.value >= totalRepayment, "Insufficient repayment amount");
        
        loans[loanId].repaid = true;
        totalFunds += totalRepayment;
        
        // Rembourser l'excédent s'il y en a
        if (msg.value > totalRepayment) {
            payable(msg.sender).transfer(msg.value - totalRepayment);
        }
        
        emit LoanRepaid(loanId, principal, interest);
    }
    
    // Calculer le retour sur investissement
    function calculateInvestmentReturn(uint256 investmentId) public view returns (uint256 principal, uint256 interest, uint256 total) {
        Investment memory inv = investments[investmentId];
        require(inv.id != 0, "Investment does not exist");
        
        principal = inv.amount;
        interest = (principal * inv.interestRate * inv.duration) / (100 * 12);
        total = principal + interest;
        
        return (principal, interest, total);
    }
    
    // Retirer son investissement (après échéance)
    function withdrawInvestment(uint256 investmentId) public {
        Investment storage inv = investments[investmentId];
        require(inv.investor == msg.sender, "Not your investment");
        require(inv.active, "Investment not active");
        require(!inv.returned, "Already returned");
        
        // Vérifier si l'échéance est atteinte (simulé ici)
        require(block.timestamp >= inv.timestamp + (inv.duration * 30 days), "Investment not matured");
        
        (uint256 principal, uint256 interest, uint256 total) = calculateInvestmentReturn(investmentId);
        require(totalFunds >= total, "Insufficient funds for return");
        
        inv.returned = true;
        inv.active = false;
        totalFunds -= total;
        investorBalances[msg.sender] -= principal;
        
        payable(msg.sender).transfer(total);
        
        emit InvestmentReturned(investmentId, msg.sender, principal, interest);
    }
    
    // Retirer investissement anticipé (avec pénalité)
    function withdrawInvestmentEarly(uint256 investmentId) public {
        Investment storage inv = investments[investmentId];
        require(inv.investor == msg.sender, "Not your investment");
        require(inv.active, "Investment not active");
        require(!inv.returned, "Already returned");
        
        // Pénalité de 10% pour retrait anticipé
        uint256 penalty = inv.amount / 10;
        uint256 returnAmount = inv.amount - penalty;
        
        require(totalFunds >= returnAmount, "Insufficient funds");
        
        inv.returned = true;
        inv.active = false;
        totalFunds -= returnAmount;
        investorBalances[msg.sender] -= inv.amount;
        
        payable(msg.sender).transfer(returnAmount);
        
        emit InvestmentReturned(investmentId, msg.sender, returnAmount, 0);
    }
    
    // Voir les investissements d'un investisseur
    function getInvestorInvestments(address investor) public view returns (uint256[] memory) {
        return investorInvestments[investor];
    }
    
    // Fonctions de lecture
    function getTotalFunds() public view returns (uint256) {
        return totalFunds;
    }
    
    function getInvestmentCount() public view returns (uint256) {
        return investmentCounter;
    }
    
    function getLoanCount() public view returns (uint256) {
        return loanCounter;
    }
    
    function getInvestment(uint256 investmentId) public view returns (Investment memory) {
        return investments[investmentId];
    }
    
    function getLoan(uint256 loanId) public view returns (Loan memory) {
        return loans[loanId];
    }
    
    // Fonction pour recevoir des ETH
    receive() external payable {
        totalFunds += msg.value;
    }
}