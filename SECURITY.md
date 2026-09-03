# 🛡️ Novakorax - Engagement de Sécurité & Conformité

Bienvenue sur le manifeste de sécurité de **Novakorax**. La confiance de nos clients et partenaires est notre priorité absolue. Nous avons bâti une infrastructure DevSecOps de niveau bancaire et étatique pour garantir la protection totale de vos données et de vos transactions.

Ce document détaille les **4 Piliers de Sécurité** inébranlables qui protègent notre écosystème.

---

## 🏛️ Pilier 1 : Isolation & Sanctuaire d'Administration (Zéro Mot de Passe)
Le compte de gestion principal de la plateforme bénéficie d'une protection absolue.
- **Passkey Biométrique Unique** : L'accès aux systèmes critiques et aux séquestres financiers n'utilise plus de mots de passe (vulnérables au phishing ou au vol). 
- **Verrouillage Matériel** : Seule la puce cryptographique matérielle de l'appareil autorisé (Touch ID / Face ID) permet le déverrouillage de l'API Vault.

## 🧱 Pilier 2 : Pare-Feu IP & Anti-Spoofing Financier
Toutes les transactions monétaires (Wave, PayDunya, Orange Money) sont blindées contre la falsification.
- **Whitelisting Stricte** : Notre `Security Shield` rejette instantanément toute requête de paiement provenant d'une adresse IP non officielle.
- **Contrôle HMAC SHA-256** : Chaque transaction est signée et vérifiée cryptographiquement.
- **En-têtes OWASP (HSTS)** : Sécurisation absolue contre le détournement de session et le clickjacking.

## ⚖️ Pilier 3 : Bouclier Juridique (Conformité CDP Sénégal - Loi n° 2008-12)
Nous respectons rigoureusement la législation sur la protection des données personnelles (RGPD & CDP Sénégal).
- **Droit à l'oubli garanti** : Vous pouvez supprimer définitivement votre compte, ce qui entraîne l'anonymisation irréversible de vos données (purge du téléphone, des photos et des identités).
- **Consentement Éclairé** : Chaque consentement (CGV, Cookies) est horodaté et isolé en base de données de manière inaltérable.
- **Chiffrement au Repos et en Transit** : Vos données sont chiffrées de bout en bout (TLS 1.3) et hachées (Bcrypt/SHA-256) dans notre base PostgreSQL.

## 💾 Pilier 4 : Sauvegardes Froides & Disaster Recovery
Pour prévenir toute perte de données, notre système est équipé d'un plan de reprise d'activité militaire.
- **Sauvegarde Chiffrée (AES-256)** : Une exportation hebdomadaire de la base de données est réalisée, compressée, et chiffrée de manière asymétrique via GPG.
- **Empreinte SHA-256** : L'intégrité de chaque archive est mathématiquement prouvée.
- **Stockage Externe Sécurisé** : Les archives sont placées dans un coffre-fort distant, assurant une restauration complète en moins de 5 minutes en cas d'incident majeur.

---

### 📞 Contact Sécurité
Pour toute question relative à la confidentialité de vos données ou pour signaler une faille potentielle, veuillez contacter notre Data Protection Officer (DPO) à l'adresse sécurisée : `security@novakorax.com`.

*Votre sécurité est notre code de conduite.*
