# Karakuri Dashboard

Tableau de bord pour suivre la ligne Karakuri (assemblage de verins) avec calcul du TRS, suivi des defauts et des temps d'arret.

## Points cles

- Suivi TRS (OEE) avec cible ajustable, jauge, KPIs et historique.
- Saisie production journaliere (temps planifie, arrets par poste, pieces, cycle ideal, defauts par poste).
- Pages detaillees pour defauts et temps d'arret par poste.
- Import CSV et export Excel (fichier .xls) des donnees.
- Analyse "5 pourquoi" avec tableau de suivi et mise a jour du resultat.
- Stockage local (localStorage) et mode clair/sombre.

## Pages

- `index.html`: dashboard principal + saisie production + analyse 5 pourquoi.
- `defaults.html`: defauts par poste + historique.
- `stops.html`: temps d'arret par poste + historique.

## Utilisation

1. Ouvrir `index.html` dans un navigateur moderne.
2. Saisir une entree de production et valider.
3. Consulter les pages "Defauts" et "Temps d'arret" depuis les tuiles KPIs.
4. Importer un CSV si besoin, ou exporter un fichier Excel.

## Format CSV (import)

Le header est detecte automatiquement (virgule ou point-virgule). Champs attendus:

- `date`
- `team` ou `equipe`
- `planned` (temps planifie en minutes)
- `stops1`/`stops2`/`stops3` ou `stops_poste1`/`stops_poste2`/`stops_poste3`
- `pieces`
- `defects1`/`defects2`/`defects3` ou `defects_poste1`/`defects_poste2`/`defects_poste3`
- `idealCycle` (cycle ideal en secondes)

Lignes invalides sont ignorees et un resume est affiche apres import.

## Export

Le bouton "Exporter Excel" genere un fichier `karakuri-dashboard.xls` avec:

- Feuille `Production`: les entrees et les indicateurs calcules.
- Feuille `Analyses`: les analyses 5 pourquoi.

## Stockage local

Les donnees sont conservees dans le navigateur:

- `karakuri_dashboard_entries_v1`
- `karakuri_why_entries_v1`
- `karakuri_trs_target`
- `karakuri_theme`

Pour repartir a zero, utiliser "Vider historique" ou supprimer le stockage du site.
