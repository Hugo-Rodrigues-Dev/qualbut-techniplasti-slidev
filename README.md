# Qualbut pour Techniplasti

Présentation commerciale Open Slide pour Techniplasti, conçue pour un oral de 10 minutes. Le diaporama suit les six chapitres du cours d’ingénierie d’affaires et se termine par une demande de rendez-vous à Oyonnax.

## Présenter

Installer Node.js 22.12 ou une version plus récente, puis exécuter dans le dossier du dépôt.

```sh
npm ci
npm run dev
```

Ouvrir `/s/techniplasti` à l’adresse affichée par le serveur et appuyer sur **F** pour projeter. En mode plein écran, appuyer sur **P** pour ouvrir les notes et le chronomètre sur l’écran de l’équipe. Les flèches servent à naviguer. Sur la diapositive 5, quatre appuis sur **→** révèlent notre réponse à chaque point sensible ; sur la diapositive 7, trois appuis déroulent le circuit d’achat avant le passage à la suite. Les autres diapositives s’animent seules à l’arrivée.

La [préparation de l’équipe](preparation.md) contient la fiche-guide, la répartition des interventions, les objections et le détail du chiffrage.

```sh
npm run build
```

La compilation génère le site statique dans `dist/`. Le fichier [index.tsx](slides/techniplasti/index.tsx) contient la présentation et les notes orales. Le chiffrage de la diapositive 11 est une estimation à mettre à jour avec les calculs validés par l’équipe.
