# Préqualification hypothécaire — Wave Média

Outil de simulation pour évaluer la capacité d'emprunt d'un groupe d'investisseurs et calculer l'équité extractible des immeubles existants.

---

## Comment déployer (15-20 minutes, aucune compétence technique requise)

Tu vas créer 2 comptes gratuits, copier des fichiers, et obtenir une URL permanente accessible 24/7.

### Étape 1 — Décompresser le dossier

Décompresse le fichier `prequal-deploy.zip`. Tu obtiens un dossier `prequal-deploy` qui contient :

```
prequal-deploy/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── .gitignore
└── src/
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

**Garde ce dossier accessible** — tu vas en avoir besoin à l'étape 3.

---

### Étape 2 — Créer un compte GitHub (gratuit)

1. Va sur **[github.com](https://github.com)**
2. Clique **« Sign up »** (ou connecte-toi si tu as déjà un compte)
3. Choisis un nom d'utilisateur, ex. `etienne-wavemedia`
4. Vérifie ton courriel

---

### Étape 3 — Créer un dépôt et téléverser les fichiers

1. Une fois connecté, clique le **« + »** en haut à droite → **« New repository »**
2. **Repository name** : `prequal` (ou ce que tu veux)
3. Coche **« Public »** (ou Private — les deux fonctionnent avec Vercel)
4. **Ne coche rien d'autre** (pas de README, pas de .gitignore — on a déjà les nôtres)
5. Clique **« Create repository »**
6. Sur la page suivante, clique le lien **« uploading an existing file »** (au milieu, dans la phrase « You can also import code… »)
7. **Glisse-dépose tout le contenu du dossier `prequal-deploy`** dans la zone de dépôt

   ⚠️ Important : glisse les **fichiers à l'intérieur** du dossier (`index.html`, `package.json`, le sous-dossier `src/`, etc.) — pas le dossier `prequal-deploy` lui-même.

8. En bas, clique **« Commit changes »**

Ton code est maintenant sur GitHub. Tu devrais voir tous les fichiers listés.

---

### Étape 4 — Déployer sur Vercel (gratuit)

1. Va sur **[vercel.com](https://vercel.com)**
2. Clique **« Sign Up »** → **« Continue with GitHub »**
3. Autorise Vercel à accéder à tes dépôts GitHub
4. Sur le tableau de bord Vercel, clique **« Add New… »** → **« Project »**
5. Trouve `prequal` dans la liste, clique **« Import »**
6. Vercel détecte automatiquement Vite. **Ne change rien**, clique simplement **« Deploy »**
7. Attends 1-2 minutes. Tu vas voir une animation de déploiement.
8. Quand c'est fini, tu obtiens une URL du genre :

   ```
   https://prequal-xxx.vercel.app
   ```

   **C'est ton outil, en ligne, partageable.**

---

### Étape 5 (optionnel) — Domaine personnalisé

Si tu veux une URL plus propre comme `prequal.wavemedia.ca` :

1. Dans Vercel, va dans ton projet → **« Settings »** → **« Domains »**
2. Ajoute le domaine voulu
3. Vercel te donne 2 entrées DNS à ajouter chez ton registrar (Namecheap, GoDaddy, OVH, etc.)
4. Une fois les DNS propagés (quelques minutes à quelques heures), c'est en ligne sur ton domaine

---

## Mises à jour futures

Quand tu veux modifier l'outil :

1. Va sur ton dépôt GitHub
2. Clique sur le fichier à modifier (ex. `src/App.jsx`)
3. Clique l'icône crayon ✏️ pour éditer
4. Modifie, clique **« Commit changes »**

Vercel détecte automatiquement et redéploie en 1-2 minutes. **Aucune autre action requise.**

---

## Coûts

- **GitHub** : gratuit (illimité pour usage perso/petit projet)
- **Vercel** : gratuit (plan Hobby couvre largement ton usage — 100 GB de bande passante/mois, builds illimités)
- **Domaine personnalisé** : ~15 $/an si tu en achètes un (optionnel)

---

## Pour développeurs (ou si tu veux tester localement)

Si tu as Node.js 18+ installé :

```bash
npm install
npm run dev
```

L'outil tourne sur `http://localhost:5173`.

Pour build de production :

```bash
npm run build
```

---

## Stack technique

- React 18
- Vite 5 (build tool)
- Tailwind CSS 3
- Lucide React (icônes)

---

## Notes importantes

- **Aucune donnée n'est stockée nulle part.** L'outil fonctionne entièrement dans le navigateur. Quand un utilisateur ferme la page, toutes les données entrées disparaissent. Ça veut dire que c'est privé par défaut, mais ça veut aussi dire qu'il faut ressaisir les infos à chaque session.
- Si tu veux ajouter une **sauvegarde de scénarios** (localStorage ou Firebase), c'est une amélioration possible — demande-moi.
- L'outil reste un **outil indicatif**. Les calculs suivent les règles canadiennes (B-20, ABD/ATD, LTV) mais ne remplacent pas la validation d'un courtier hypothécaire.
