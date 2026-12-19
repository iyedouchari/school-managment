# EduGestion · Écrans Stitch

Les dossiers ci-dessous se trouvent dans l’export stitch_remix_of_educational_portal_management_system. Les composants React reprennent les classes, les sections, les intitulés et les tableaux de code.html. Les fichiers frontend/src/assets/stitch contiennent les styles et les métadonnées extraites. Les scripts de démonstration et les données d’exemple sont remplacés par React Router et les appels à Spring Boot. Les polices et les icônes sont servies localement.

| Route | Source Stitch |
| --- | --- |
| `/admin/dashboard` | tableau_de_bord_administrateur |
| `/admin/notes` | consultation_des_notes_administrateur |
| `/admin/notes/:eleveId` | d_tails_des_notes_d_un_l_ve_administrateur |
| `/admin/absences` | suivi_des_absences_administrateur |
| `/admin/bulletins` | gestion_et_g_n_ration_des_bulletins_administrateur |
| `/admin/bulletins/:id` | d_tails_et_publication_d_un_bulletin_administrateur |
| `/enseignant/dashboard` | tableau_de_bord_enseignant |
| `/enseignant/mes-classes` | mes_classes_enseignant |
| `/enseignant/mes-classes/:id` | liste_des_l_ves_d_une_classe_enseignant |
| `/enseignant/mes-matieres` | mes_mati_res_enseignant |
| `/enseignant/evaluations` | liste_des_valuations_enseignant |
| `/enseignant/evaluations/nouvelle` | cr_ation_d_une_valuation_enseignant |
| `/enseignant/evaluations/:id/modifier` | modification_d_une_valuation_enseignant |
| `/enseignant/evaluations/:id/notes` | saisie_et_modification_des_notes_enseignant |
| `/enseignant/absences` | gestion_des_absences_enseignant |
| `/enseignant/absences/:seanceId` | registre_de_pr_sence_d_une_s_ance_enseignant |
| `/enseignant/ressources` | gestion_des_ressources_p_dagogiques_enseignant |
| `/enseignant/devoirs` | gestion_des_devoirs_enseignant |
| `/eleve/dashboard` | tableau_de_bord_l_ve |
| `/eleve/matieres` | mes_mati_res_l_ve |
| `/eleve/notes` | mes_notes_et_moyennes_l_ve |
| `/eleve/absences` | mes_absences_l_ve |
| `/eleve/bulletins` | mes_bulletins_l_ve |
| `/eleve/bulletins/:id` | d_tails_d_un_bulletin_l_ve |
| `/eleve/ressources` | ressources_p_dagogiques_l_ve |
| `/eleve/devoirs` | mes_devoirs_l_ve |

Les moyennes sont normalisées sur 20. Le classement compare les inscriptions avec notes de la même classe et de la même période. Les ex æquo partagent le même rang. Une publication fige le détail des résultats, le classement et les observations. Les anciens bulletins sans instantané conservent leur relevé texte.

Les statistiques par matière remplacent les exemples par pôle disciplinaire car le modèle académique ne définit pas de pôles. L’assiduité porte sur les présences renseignées. Le volume horaire correspond aux séances de la semaine courante. Le statut terminé d’un devoir reste sur l’appareil de l’élève. Le dépôt accepte les PDF de 5 Mo maximum.

Les contrôles d’accès sont appliqués par le serveur. Les routes React ne remplacent pas ces contrôles.
