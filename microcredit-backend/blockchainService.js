const { ethers } = require('ethers');
const fs = require('fs');

class BlockchainService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider('http://127.0.0.1:7545');
    this.contractAddresses = this.loadContractAddresses();
  }

  loadContractAddresses() {
    try {
      const config = JSON.parse(fs.readFileSync('./contracts-config.json', 'utf8'));
      return config;
    } catch (error) {
      console.warn('⚠️ Configuration des contrats non trouvée');
      return null;
    }
  }

  async repayLoanOnBlockchain(creditId, amount, privateKey) {
    if (!this.contractAddresses) {
      throw new Error('Contrats non déployés');
    }

    const wallet = new ethers.Wallet(privateKey, this.provider);
    
    const contractABI = [
      "function rembourser(uint256 id) external payable",
      "function calculerMontantTotal(uint256 id) external view returns (uint256 montantTotal, uint256 interet)"
    ];

    const contract = new ethers.Contract(
      this.contractAddresses.gestionCredit,
      contractABI,
      wallet
    );

    const tx = await contract.rembourser(creditId, {
      value: ethers.parseEther(amount.toString())
    });

    return await tx.wait();
  }

  async calculateTotalAmount(creditId) {
    if (!this.contractAddresses) {
      return null;
    }

    const contractABI = [
      "function calculerMontantTotal(uint256 id) external view returns (uint256 montantTotal, uint256 interet)"
    ];

    const contract = new ethers.Contract(
      this.contractAddresses.gestionCredit,
      contractABI,
      this.provider
    );

    try {
      const [montantTotal, interet] = await contract.calculerMontantTotal(creditId);
      return {
        montantTotal: parseFloat(ethers.formatEther(montantTotal)),
        interet: parseFloat(ethers.formatEther(interet))
      };
    } catch (error) {
      console.error('Erreur calcul blockchain:', error);
      return null;
    }
  }

  async repayInvestmentOnBlockchain(investmentId, amount, privateKey) {
    if (!this.contractAddresses) {
      throw new Error('Contrats non déployés');
    }

    const wallet = new ethers.Wallet(privateKey, this.provider);
    
    const contractABI = [
      "function repayInvestment(uint256 investmentId) external payable",
      "function calculateInvestmentReturn(uint256 investmentId) external view returns (uint256 principal, uint256 interest, uint256 total)"
    ];

    const contract = new ethers.Contract(
      this.contractAddresses.gestionInvestissement || this.contractAddresses.gestionCredit,
      contractABI,
      wallet
    );

    const tx = await contract.repayInvestment(investmentId, {
      value: ethers.parseEther(amount.toString())
    });

    return await tx.wait();
  }
}

module.exports = BlockchainService;