// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract GestionCredit {
    enum StatutCredit { EnAttente, Approuve, Decaisse, Rembourse }

    struct Credit {
        uint id;
        address emprunteur;
        uint montant;
        uint rembourse;
        uint tauxInteret;
        uint duree;
        StatutCredit statut;
        uint dateCreation;
    }

    // Adresses fixes de votre workspace Ganache
    address constant ENTREPRISE = 0x43030d4247049B68f6efD723730936B59F898781;
    address constant CLIENT = 0xBc2B5b2e60cC49e11A2CF96DD4b041C8e50cd7bB;
    address constant FINANCEUR = 0x7752c3Daf4112157A2dc482eb8179A1C4894fa6D;
    address constant PRETEUR = 0xe947e06568967BC30B32C2003645Ece0D0C189dd;
    address constant ADMIN = 0x0D869ca8021063fed476c19d4A1bAe9bc129E26a;

    mapping(uint => Credit) public credits;
    uint public prochainId = 1;

    event CreditDemande(uint indexed id, address indexed emprunteur, uint montant);
    event CreditApprouve(uint indexed id, address indexed approbateur);
    event CreditDecaisse(uint indexed id, uint montant);
    event CreditRembourse(uint indexed id, uint montant);

    modifier uniquementClient() {
        require(msg.sender == CLIENT, "Non autorise: Client requis");
        _;
    }

    modifier uniquementFinanceurOuPreteur() {
        require(msg.sender == FINANCEUR || msg.sender == PRETEUR, "Non autorise: Financeur ou Preteur requis");
        _;
    }

    modifier uniquementEntreprise() {
        require(msg.sender == ENTREPRISE, "Non autorise: Entreprise requise");
        _;
    }

    function demanderCredit(uint montant, uint tauxInteret, uint duree) external uniquementClient {
        require(tauxInteret > 0 && tauxInteret <= 25, "Taux invalide");
        require(duree > 0 && duree <= 60, "Duree invalide");
        
        credits[prochainId] = Credit({
            id: prochainId,
            emprunteur: msg.sender,
            montant: montant,
            rembourse: 0,
            tauxInteret: tauxInteret,
            duree: duree,
            statut: StatutCredit.EnAttente,
            dateCreation: block.timestamp
        });
        
        emit CreditDemande(prochainId, msg.sender, montant);
        prochainId++;
    }

    function approuverCredit(uint id) external uniquementFinanceurOuPreteur {
        require(credits[id].statut == StatutCredit.EnAttente, "Credit deja traite");
        credits[id].statut = StatutCredit.Approuve;
        
        emit CreditApprouve(id, msg.sender);
    }

    function decaisser(uint id) external payable uniquementEntreprise {
        Credit storage c = credits[id];
        require(c.statut == StatutCredit.Approuve, "Credit pas approuve");
        require(msg.value == c.montant, "Montant incorrect");
        
        c.statut = StatutCredit.Decaisse;
        payable(c.emprunteur).transfer(msg.value);
        
        emit CreditDecaisse(id, msg.value);
    }

    function rembourser(uint id) external payable uniquementClient {
        Credit storage c = credits[id];
        require(c.emprunteur == msg.sender, "Pas votre credit");
        require(c.statut == StatutCredit.Decaisse, "Credit non decaisse");
        
        c.rembourse += msg.value;
        
        // Calculer le montant total avec intérêts (formule: montant * taux * duree / 1200)
        uint interet = (c.montant * c.tauxInteret * c.duree) / 1200;
        uint montantTotal = c.montant + interet;
        
        if (c.rembourse >= montantTotal) {
            c.statut = StatutCredit.Rembourse;
        }
        
        // Transférer à l'entreprise
        payable(ENTREPRISE).transfer(msg.value);
        
        emit CreditRembourse(id, msg.value);
    }
    
    function calculerMontantTotal(uint id) external view returns (uint montantTotal, uint interet) {
        Credit memory c = credits[id];
        interet = (c.montant * c.tauxInteret * c.duree) / 1200;
        montantTotal = c.montant + interet;
        return (montantTotal, interet);
    }

    function getCredit(uint id) external view returns (Credit memory) {
        return credits[id];
    }

    function getTousLesCredits() external view returns (Credit[] memory) {
        Credit[] memory result = new Credit[](prochainId - 1);
        for (uint i = 1; i < prochainId; i++) {
            result[i - 1] = credits[i];
        }
        return result;
    }

    function getCreditsParStatut(StatutCredit statut) external view returns (Credit[] memory) {
        uint count = 0;
        for (uint i = 1; i < prochainId; i++) {
            if (credits[i].statut == statut) {
                count++;
            }
        }
        
        Credit[] memory result = new Credit[](count);
        uint index = 0;
        for (uint i = 1; i < prochainId; i++) {
            if (credits[i].statut == statut) {
                result[index] = credits[i];
                index++;
            }
        }
        return result;
    }

    // Fonction pour récupérer le solde du contrat (entreprise)
    function getSoldeContrat() external view returns (uint) {
        return address(this).balance;
    }

    // Fonction pour alimenter le contrat (entreprise)
    function alimenterContrat() external payable uniquementEntreprise {
        // Les fonds sont automatiquement ajoutés au contrat
    }
}