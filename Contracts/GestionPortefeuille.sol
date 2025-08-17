// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract GestionPortefeuille {
    struct Transaction {
        uint id;
        address from;
        address to;
        uint montant;
        string typeTransaction; // "investment", "loan", "repayment"
        uint timestamp;
        string description;
    }

    // Adresses fixes
    address constant ENTREPRISE = 0x43030d4247049B68f6efD723730936B59F898781;
    address constant CLIENT = 0xBc2B5b2e60cC49e11A2CF96DD4b041C8e50cd7bB;
    address constant FINANCEUR = 0x7752c3Daf4112157A2dc482eb8179A1C4894fa6D;
    address constant PRETEUR = 0xe947e06568967BC30B32C2003645Ece0D0C189dd;
    address constant ADMIN = 0x0D869ca8021063fed476c19d4A1bAe9bc129E26a;

    mapping(uint => Transaction) public transactions;
    mapping(address => uint) public soldes;
    uint public prochainId = 1;

    event TransactionEnregistree(uint indexed id, address indexed from, address indexed to, uint montant, string typeTransaction);
    event SoldeModifie(address indexed compte, uint nouveauSolde);

    modifier uniquementAutorise() {
        require(
            msg.sender == ENTREPRISE || 
            msg.sender == ADMIN || 
            msg.sender == FINANCEUR || 
            msg.sender == PRETEUR,
            "Non autorise"
        );
        _;
    }

    modifier uniquementEntrepriseOuAdmin() {
        require(msg.sender == ENTREPRISE || msg.sender == ADMIN, "Non autorise: Entreprise ou Admin requis");
        _;
    }

    function enregistrerTransaction(
        address from,
        address to,
        uint montant,
        string memory typeTransaction,
        string memory description
    ) external uniquementAutorise {
        transactions[prochainId] = Transaction({
            id: prochainId,
            from: from,
            to: to,
            montant: montant,
            typeTransaction: typeTransaction,
            timestamp: block.timestamp,
            description: description
        });

        emit TransactionEnregistree(prochainId, from, to, montant, typeTransaction);
        prochainId++;
    }

    function mettreAJourSolde(address compte, uint nouveauSolde) external uniquementEntrepriseOuAdmin {
        soldes[compte] = nouveauSolde;
        emit SoldeModifie(compte, nouveauSolde);
    }

    function ajouterAuSolde(address compte, uint montant) external uniquementEntrepriseOuAdmin {
        soldes[compte] += montant;
        emit SoldeModifie(compte, soldes[compte]);
    }

    function retirerDuSolde(address compte, uint montant) external uniquementEntrepriseOuAdmin {
        require(soldes[compte] >= montant, "Solde insuffisant");
        soldes[compte] -= montant;
        emit SoldeModifie(compte, soldes[compte]);
    }

    function getSolde(address compte) external view returns (uint) {
        return soldes[compte];
    }

    function getTransaction(uint id) external view returns (Transaction memory) {
        return transactions[id];
    }

    function getToutesLesTransactions() external view returns (Transaction[] memory) {
        Transaction[] memory result = new Transaction[](prochainId - 1);
        for (uint i = 1; i < prochainId; i++) {
            result[i - 1] = transactions[i];
        }
        return result;
    }

    function getTransactionsParType(string memory typeTransaction) external view returns (Transaction[] memory) {
        uint count = 0;
        for (uint i = 1; i < prochainId; i++) {
            if (keccak256(bytes(transactions[i].typeTransaction)) == keccak256(bytes(typeTransaction))) {
                count++;
            }
        }
        
        Transaction[] memory result = new Transaction[](count);
        uint index = 0;
        for (uint i = 1; i < prochainId; i++) {
            if (keccak256(bytes(transactions[i].typeTransaction)) == keccak256(bytes(typeTransaction))) {
                result[index] = transactions[i];
                index++;
            }
        }
        return result;
    }

    function getStatistiques() external view returns (
        uint totalTransactions,
        uint soldeEntreprise,
        uint soldeClient,
        uint soldeFinanceur,
        uint soldePreteur
    ) {
        return (
            prochainId - 1,
            soldes[ENTREPRISE],
            soldes[CLIENT],
            soldes[FINANCEUR],
            soldes[PRETEUR]
        );
    }

    // Fonction pour alimenter le portefeuille (entreprise)
    function alimenterPortefeuille() external payable uniquementEntrepriseOuAdmin {
        soldes[msg.sender] += msg.value;
        emit SoldeModifie(msg.sender, soldes[msg.sender]);
    }
}