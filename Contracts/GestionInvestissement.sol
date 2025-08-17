// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract InvestmentReturnContract {
    // Adresses fixes de votre workspace Ganache
    address constant ENTREPRISE = 0x43030d4247049B68f6efD723730936B59F898781;
    address constant CLIENT = 0xBc2B5b2e60cC49e11A2CF96DD4b041C8e50cd7bB;
    address constant FINANCEUR = 0x7752c3Daf4112157A2dc482eb8179A1C4894fa6D;
    address constant PRETEUR = 0xe947e06568967BC30B32C2003645Ece0D0C189dd;
    address constant ADMIN = 0x0D869ca8021063fed476c19d4A1bAe9bc129E26a;
    
    address public owner;
    uint256 public totalFunds;
    uint256 public loanCounter;
    uint256 public investmentCounter;
    
    struct Investment {
        uint256 id;
        address investor;
        uint256 amount;
        uint256 interestRate;
        uint256 timestamp;
        uint256 duration;
        bool active;
        bool returned;
    }
    
    struct Loan {
        uint256 id;
        address borrower;
        uint256 amount;
        uint256 interestRate;
        uint256 duration;
        bool approved;
        bool funded;
        bool repaid;
        uint256 timestamp;
    }
    
    mapping(uint256 => Investment) public investments;
    mapping(uint256 => Loan) public loans;
    mapping(address => uint256[]) public investorInvestments;
    mapping(address => uint256) public investorBalances;
    
    event InvestmentMade(uint256 investmentId, address investor, uint256 amount, uint256 interestRate, uint256 duration);
    event LoanCreated(uint256 loanId, address borrower, uint256 amount, uint256 interestRate, uint256 duration);
    event LoanApproved(uint256 loanId);
    event LoanFunded(uint256 loanId, uint256 amount, address borrower);
    event LoanRepaid(uint256 loanId, uint256 amount, uint256 interest);
    event InvestmentReturned(uint256 investmentId, address investor, uint256 principal, uint256 interest);
    
    modifier uniquementFinanceur() {
        require(msg.sender == FINANCEUR, "Non autorise: Financeur requis");
        _;
    }
    
    modifier uniquementEntreprise() {
        require(msg.sender == ENTREPRISE, "Non autorise: Entreprise requise");
        _;
    }
    
    modifier uniquementClient() {
        require(msg.sender == CLIENT, "Non autorise: Client requis");
        _;
    }
    
    constructor() payable {
        owner = ENTREPRISE;
        totalFunds = 10000;
        loanCounter = 0;
        investmentCounter = 0;
    }
    
    function invest(uint256 interestRate, uint256 durationMonths) public payable uniquementFinanceur {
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
    
    function createLoan(uint256 amount, uint256 interestRate, uint256 durationMonths) public uniquementClient {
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
    
    function approveLoan(uint256 loanId) public uniquementEntreprise {
        require(loans[loanId].id != 0, "Loan does not exist");
        require(!loans[loanId].approved, "Already approved");
        
        loans[loanId].approved = true;
        emit LoanApproved(loanId);
    }
    
    function fundLoan(uint256 loanId) public uniquementEntreprise {
        require(loans[loanId].approved, "Not approved");
        require(!loans[loanId].funded, "Already funded");
        require(totalFunds >= loans[loanId].amount, "Insufficient funds");
        
        uint256 amount = loans[loanId].amount;
        totalFunds -= amount;
        loans[loanId].funded = true;
        
        payable(loans[loanId].borrower).transfer(amount);
        
        emit LoanFunded(loanId, amount, loans[loanId].borrower);
    }
    
    function repayLoan(uint256 loanId) public payable uniquementClient {
        require(loans[loanId].borrower == msg.sender, "Not your loan");
        require(loans[loanId].funded, "Loan not funded");
        require(!loans[loanId].repaid, "Already repaid");
        
        uint256 principal = loans[loanId].amount;
        uint256 interest = (principal * loans[loanId].interestRate * loans[loanId].duration) / 1200;
        uint256 totalRepayment = principal + interest;
        
        require(msg.value >= totalRepayment, "Insufficient repayment amount");
        
        loans[loanId].repaid = true;
        totalFunds += totalRepayment;
        
        if (msg.value > totalRepayment) {
            payable(msg.sender).transfer(msg.value - totalRepayment);
        }
        
        emit LoanRepaid(loanId, principal, interest);
    }
    
    function calculateInvestmentReturn(uint256 investmentId) public view returns (uint256 principal, uint256 interest, uint256 total) {
        Investment memory inv = investments[investmentId];
        require(inv.id != 0, "Investment does not exist");
        
        principal = inv.amount;
        interest = (principal * inv.interestRate * inv.duration) / 1200;
        total = principal + interest;
        
        return (principal, interest, total);
    }
    
    function withdrawInvestment(uint256 investmentId) public uniquementFinanceur {
        Investment storage inv = investments[investmentId];
        require(inv.investor == msg.sender, "Not your investment");
        require(inv.active, "Investment not active");
        require(!inv.returned, "Already returned");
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
    
    // Fonction pour que l'entreprise rembourse un investissement
    function repayInvestment(uint256 investmentId) external payable uniquementEntreprise {
        Investment storage inv = investments[investmentId];
        require(inv.active, "Investment not active");
        require(!inv.returned, "Already returned");
        
        (uint256 principal, uint256 interest, uint256 total) = calculateInvestmentReturn(investmentId);
        require(msg.value >= total, "Insufficient repayment amount");
        
        inv.returned = true;
        inv.active = false;
        totalFunds -= principal; // Retirer seulement le capital des fonds
        investorBalances[inv.investor] -= principal;
        
        // Transférer à l'investisseur
        payable(inv.investor).transfer(total);
        
        // Rembourser l'excédent s'il y en a
        if (msg.value > total) {
            payable(msg.sender).transfer(msg.value - total);
        }
        
        emit InvestmentReturned(investmentId, inv.investor, principal, interest);
    }
    
    function getInvestorInvestments(address investor) public view returns (uint256[] memory) {
        return investorInvestments[investor];
    }
    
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
    
    receive() external payable {
        totalFunds += msg.value;
    }
}