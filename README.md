# Qualbut pour Techniplasti

Présentation commerciale du projet Amiral Ackbar, conçue pour un oral de 10 minutes. Le diaporama suit les six chapitres du cours d’ingénierie d’affaires et se termine par une demande de rendez-vous à Oyonnax.

## Présenter

Installer Node.js 22.12 ou une version plus récente, puis exécuter dans le dossier du dépôt.

```sh
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Slidev. À deux écrans, utiliser `/presenter/1` pour voir les notes de prise de parole et le minutage. La fenêtre principale reste destinée au public. La [préparation équipe](preparation.md) contient la répartition des interventions, les objections et le détail du chiffrage.

```sh
npm run build
```

La compilation génère le site statique dans `dist/` et retire les notes orales. Le fichier `slides.md` est la source de la présentation. Le chiffrage de la diapositive 9 est une simulation provisoire à remplacer par les calculs validés par l’équipe.
