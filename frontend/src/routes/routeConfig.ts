import type { NavRole } from '@/features/auth/types';

export const SCHOOL_NAME = 'Lycée';

export type NavIconName =
  | 'dashboard'
  | 'group'
  | 'school'
  | 'co_present'
  | 'stairs'
  | 'account_tree'
  | 'meeting_room'
  | 'menu_book'
  | 'how_to_reg'
  | 'assignment_ind'
  | 'domain'
  | 'calendar_month'
  | 'person'
  | 'groups'
  | 'edit_note'
  | 'fact_check'
  | 'grade'
  | 'calendar_today'
  | 'event_busy'
  | 'folder_shared';

export interface NavItem {
  id: string;
  icon: NavIconName;
  label: string;
  path: string;
  group?: string;
  description?: string;
}

export interface NotificationItem {
  id: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface RoleConfig {
  id: NavRole;
  label: string;
  section: string;
  badge: string;
  initials: string;
  name: string;
  roleLabel: string;
  email: string;
  defaultTitle: string;
  defaultPath: string;
  items: NavItem[];
  notifications: NotificationItem[];
}

export const ROLE_CONFIGS: Record<NavRole, RoleConfig> = {
  admin: {
    id: 'admin',
    label: 'Administrateur',
    section: 'Espace Administrateur',
    badge: 'Administrateur',
    initials: 'MD',
    name: 'Marie Dupont',
    roleLabel: 'Administratrice',
    email: 'marie.dupont@lycee.fr',
    defaultTitle: 'Tableau de bord — Administrateur',
    defaultPath: '/admin/dashboard',
    items: [
      {
        id: 'dashboard',
        icon: 'dashboard',
        label: 'Tableau de bord',
        path: '/admin/dashboard',
        group: "Vue d'ensemble",
        description: 'Vue d’ensemble et indicateurs de l’établissement',
      },
      {
        id: 'eleves',
        icon: 'school',
        label: 'Élèves',
        path: '/admin/eleves',
        group: 'Scolarité',
        description: 'Fiches élèves, coordonnées et dossiers scolaires',
      },
      {
        id: 'inscriptions',
        icon: 'how_to_reg',
        label: 'Inscriptions',
        path: '/admin/inscriptions',
        group: 'Scolarité',
        description: 'Demandes en attente et validations annuelles',
      },
      {
        id: 'emploi-du-temps',
        icon: 'calendar_month',
        label: 'Emplois du temps',
        path: '/admin/emploi-du-temps',
        group: 'Scolarité',
        description: 'Grille hebdomadaire et réservations ponctuelles',
      },
      {
        id: 'enseignants',
        icon: 'co_present',
        label: 'Enseignants',
        path: '/admin/enseignants',
        group: 'Pédagogie',
        description: 'Équipe pédagogique et volumes horaires',
      },
      {
        id: 'affectations',
        icon: 'assignment_ind',
        label: 'Affectations',
        path: '/admin/affectations',
        group: 'Pédagogie',
        description: 'Répartition des enseignants par classe et matière',
      },
      {
        id: 'matieres',
        icon: 'menu_book',
        label: 'Matières',
        path: '/admin/matieres',
        group: 'Pédagogie',
        description: 'Disciplines, coefficients et programmes',
      },
      {
        id: 'classes',
        icon: 'meeting_room',
        label: 'Classes',
        path: '/admin/classes',
        group: 'Pédagogie',
        description: 'Effectifs, professeurs principaux et délégués',
      },
      {
        id: 'filieres',
        icon: 'account_tree',
        label: 'Filières',
        path: '/admin/filieres',
        group: 'Structure',
        description: 'Générale, Technologique et spécialités',
      },
      {
        id: 'niveaux',
        icon: 'stairs',
        label: 'Niveaux',
        path: '/admin/niveaux',
        group: 'Structure',
        description: 'Seconde, Première, Terminale et classes préparatoires',
      },
      {
        id: 'salles',
        icon: 'domain',
        label: 'Salles',
        path: '/admin/salles',
        group: 'Structure',
        description: 'Capacités, laboratoires et disponibilités',
      },
      {
        id: 'utilisateurs',
        icon: 'group',
        label: 'Utilisateurs',
        path: '/admin/utilisateurs',
        group: 'Administration',
        description: 'Comptes, droits d’accès et réinitialisations',
      },
      {
        id: 'profil',
        icon: 'person',
        label: 'Mon profil',
        path: '/profil',
        group: 'Administration',
        description: 'Informations personnelles et préférences de compte',
      },
    ],
    notifications: [
      {
        id: 'notif-admin-1',
        message: "Nouvelle demande d'inscription : Inès Benali (Seconde G2)",
        timestamp: 'Il y a 15 minutes',
        read: false,
      },
      {
        id: 'notif-admin-2',
        message: 'Bulletins du Trimestre 1 prêts pour validation',
        timestamp: "Aujourd'hui à 09:15",
        read: false,
      },
    ],
  },
  teacher: {
    id: 'teacher',
    label: 'Enseignant',
    section: 'Espace Enseignant',
    badge: 'Enseignant',
    initials: 'PB',
    name: 'Pierre Bernard',
    roleLabel: 'Professeur de Mathématiques',
    email: 'pierre.bernard@lycee.fr',
    defaultTitle: 'Mon espace — Enseignant',
    defaultPath: '/profil',
    items: [
      {
        id: 'profil',
        icon: 'person',
        label: 'Mon profil',
        path: '/profil',
        group: 'Compte',
        description: 'Coordonnées et préférences de compte',
      },
    ],
    notifications: [],
  },
  student: {
    id: 'student',
    label: 'Élève',
    section: 'Espace Élève',
    badge: 'Élève • Terminale S2',
    initials: 'LM',
    name: 'Lucas Moreau',
    roleLabel: 'Élève',
    email: 'lucas.moreau@eleve.lycee.fr',
    defaultTitle: 'Mon espace — Élève',
    defaultPath: '/profil',
    items: [
      {
        id: 'profil',
        icon: 'person',
        label: 'Mon profil',
        path: '/profil',
        group: 'Compte',
        description: 'Informations de contact et paramètres de sécurité',
      },
    ],
    notifications: [],
  },
};

export function getNavItemByPath(role: NavRole, pathname: string): NavItem | undefined {
  return ROLE_CONFIGS[role].items.find((item) => item.path === pathname);
}

export function getNavItemById(role: NavRole, id: string): NavItem | undefined {
  return ROLE_CONFIGS[role].items.find((item) => item.id === id);
}
