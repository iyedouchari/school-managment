---
name: "EduGestion — Système de Design"
description: "Système de design SaaS éducatif clair, structuré et bithème (clair/sombre) pour la plateforme de gestion scolaire EduGestion."
---

## Overview

**EduGestion** adopte une esthétique **Corporate / Modern** et **Minimalism** adaptée au secteur éducatif francophone : lisible, rigoureuse et rassurante pour les directions d'établissement, les enseignants et les élèves. La hiérarchie repose sur des surfaces neutres claires, une palette structurée autour du bleu profond (autorité académique et navigation) et du vert émeraude (validation, assiduité et progression), sans fioritures ni dégradés superflus. L'interface prend en charge les modes clair et sombre avec des contrastes conformes WCAG AA.

## Colors

La palette s'articule autour d'un bleu profond institutionnel (`primary`) pour les actions principales et l'ancrage visuel, associé à un vert émeraude (`secondary`) réservé aux indicateurs positifs, à l'assiduité et aux validations pédagogiques. Les surfaces neutres légèrement bleutées offrent une lecture reposante sur de longues sessions de saisie de notes ou de consultation d'emplois du temps.

- **Primary (Bleu profond) :** Actions principales, liens actifs, états sélectionnés et repères de navigation.
- **Secondary (Vert émeraude) :** Présence, publications de bulletins, validations et progression académique.
- **Warning / Tertiary :** Retards, alertes de conflit d'horaire et demandes en attente.
- **Error :** Absences non justifiées, erreurs de saisie et suppressions.

```yaml
colors:
  success: "#006C4A"
  warning: "#A23F13"
  light:
    primary: "#00288E"
    on-primary: "#FFFFFF"
    primary-container: "#1E40AF"
    on-primary-container: "#FFFFFF"
    secondary: "#006C4A"
    on-secondary: "#FFFFFF"
    secondary-container: "#82F5C1"
    on-secondary-container: "#002114"
    tertiary: "#611E00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCE"
    on-tertiary-container: "#380D00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
    background: "#FBF8FF"
    on-background: "#1A1B22"
    surface: "#FBF8FF"
    surface-dim: "#DAD9E3"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F2FC"
    surface-container: "#EEEDF7"
    surface-container-high: "#E8E7F1"
    surface-container-highest: "#E3E1EB"
    on-surface: "#1A1B22"
    surface-variant: "#E1E1F2"
    on-surface-variant: "#444653"
    outline: "#757684"
    outline-variant: "#C4C5D5"
    inverse-surface: "#2F3037"
    inverse-on-surface: "#F1F0FA"
    inverse-primary: "#B8C4FF"
  dark:
    primary: "#B8C4FF"
    on-primary: "#002584"
    primary-container: "#1E40AF"
    on-primary-container: "#FFFFFF"
    secondary: "#68DBA9"
    on-secondary: "#003825"
    secondary-container: "#005137"
    on-secondary-container: "#BEFFDC"
    tertiary: "#FFB59A"
    on-tertiary: "#5A1B00"
    tertiary-container: "#802A00"
    on-tertiary-container: "#FFDBCE"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#12131A"
    on-background: "#E3E1EB"
    surface: "#12131A"
    surface-dim: "#12131A"
    surface-bright: "#383940"
    surface-container-lowest: "#0D0E14"
    surface-container-low: "#1A1B22"
    surface-container: "#1E1F26"
    surface-container-high: "#282A31"
    surface-container-highest: "#33343C"
    on-surface: "#E3E1EB"
    surface-variant: "#444653"
    on-surface-variant: "#C4C5D5"
    outline: "#8E909F"
    outline-variant: "#444653"
    inverse-surface: "#E3E1EB"
    inverse-on-surface: "#2F3037"
    inverse-primary: "#3755C3"
```

## Typography

La typographie associe **Alata** pour les titres et repères hiérarchiques (géométrique, nette et lisible) à **Instrument Sans** pour le corps de texte, les formulaires et les tableaux denses. **Spline Sans Mono** est réservée aux matricules, codes matières, identifiants et données tabulaires numériques (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alata"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

L'application utilise une structure **Dashboard Shell** avec une barre latérale rétractable à gauche (`260px` étendue, `72px` réduite sur desktop ; tiroir coulissant sur mobile/tablette) et une barre supérieure fixe (`64px`) regroupant le fil d'Ariane, les notifications et le profil utilisateur. La zone de contenu principale suit une grille fluide à 12 colonnes avec des gouttières de `16px` à `24px` sur une échelle stricte de `4px`. Les pages d'authentification utilisent une carte centrée (`440px` max) sur fond neutre `surface-container-low`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

La profondeur repose sur des **couches tonales (Tonal Layers)** et des **bordures discrètes (Low-contrast outlines)** d'1px (`outline-variant`) plutôt que sur des ombres portées lourdes. Le fond de page (`surface` / `surface-container-low`) porte des cartes blanches (`surface-container-lowest` en clair, `surface-container` en sombre) bordées finement. Les menus déroulants et dialogues modaux utilisent une ombre ambiante légère et nette pour se détacher du plan de travail. Aucun flou d'arrière-plan (`backdrop-blur`) ni effet glassmorphisme n'est utilisé sur les barres ou cartes.

## Shapes

Les rayons d'angle restent sobres et fonctionnels : `8px` par défaut pour les boutons et champs de formulaire, `12px` pour les cartes et tableaux, `16px` pour les fenêtres modales, et `9999px` pour les badges de statut et avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Les transitions sont rapides, précises et sans effet décoratif. Les changements d'état (survol de bouton, focus, sélection de ligne) s'exécutent en `120ms`. L'ouverture des tiroirs, menus et modales utilise une courbe décélérée de `200ms`. Aucune animation en boucle ni transition sur les propriétés de géométrie (`transition-all` interdit). Respect strict de `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Langue :** 100 % français dans toute l'interface (navigation, formulaires, boutons, statuts, messages d'erreur, notifications).
- **Ton :** Professionnel, clair, direct et bienveillant, adapté à un environnement scolaire (vouvoiement dans les messages système et formulaires).
- **Casse :** Casse de phrase (*Sentence case*) pour les titres, libellés de boutons et en-têtes de colonnes.
- **Libellés d'action :** Verbes à l'infinitif ou nominaux précis (`Se connecter`, `Créer un compte`, `Enregistrer les notes`, `Publier les bulletins`, `Télécharger le PDF`). Jamais « OK » ou « Valider » générique.
- **Formats :** Dates en `JJ/MM/AAAA` (ex. `18/12/2026`), heures en `HH:MM` (ex. `08:30 – 10:30`), notes sur `/20` avec `tabular-nums`, et données réalistes d'un établissement français (ex. Lycée Jean-Moulin, classes `Terminale S1`, `1ère ES2`, `2nde A`, matricules `ELV-2026-0142`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
