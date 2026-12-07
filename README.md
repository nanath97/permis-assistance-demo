# Permis Assistance — démo d'espace de gestion

Démo statique (HTML / CSS / JS pur, sans dépendance ni build).
Données fictives stockées dans le navigateur (localStorage) : aucune base de données, aucun envoi réel de message.

## Lancer en local
Ouvrir `index.html` dans un navigateur, ou :
```
npx serve .
```

## Pages
- `#/` : tableau de bord
- `#/clients` : liste des clients (recherche + filtre par statut)
- `#/clients/<id>` : fiche client
- `#/depot/<jeton>` : page publique de dépôt (lien copié depuis la fiche client)

Bouton « Réinitialiser la démo » dans la barre latérale pour revenir aux données d'origine.

## Mise en ligne sur Render
1. Pousser ce dossier sur un dépôt GitHub.
2. Sur Render : **New → Blueprint** (utilise `render.yaml`)
   ou **New → Static Site** avec Build Command vide et Publish Directory `.`.
