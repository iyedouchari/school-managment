-- Existing rows receive migration time where no creation timestamp was recorded.
alter table sc_note add c_date_saisie timestamp default current_timestamp not null;
alter table sc_absence add c_date_saisie timestamp default current_timestamp not null;
alter table sc_ressource add c_date_ajout timestamp default current_timestamp not null;
alter table sc_bulletin add c_date_generation timestamp;
alter table sc_ressource add c_fichier_url varchar2(1000 char);

alter table sc_note modify c_commentaire varchar2(500 char);
alter table sc_absence modify c_justification varchar2(1000 char);
alter table sc_bulletin modify c_appreciation varchar2(1000 char);

alter table sc_evaluation modify c_coefficient number(14,4) default 1;
alter table sc_evaluation modify c_bareme number(14,4) default 20;
alter table sc_absence modify c_statut varchar2(240 char) default 'ABSENT';
alter table sc_bulletin modify c_statut varchar2(240 char) default 'BROUILLON';

alter table sc_absence add constraint ck_sc_absence_statut
    check (c_statut in ('PRESENT','ABSENT','RETARD','JUSTIFIE'));
alter table sc_bulletin add constraint ck_sc_bulletin_statut
    check (c_statut in ('BROUILLON','VALIDE','PUBLIE'));
alter table sc_bulletin add constraint ck_sc_bulletin_moyenne check (c_moyenne between 0 and 20);
alter table sc_ressource add constraint ck_sc_ressource_type
    check (c_type in ('SUPPORT','DEVOIR','COURS','EXERCICE','CORRECTION','DOCUMENT','AUTRE'));
