-- The role and status domains use CHECK constraints. The synchronization row is the only required reference.
MERGE INTO WRITE_LOCK t USING (SELECT 1 AS ID FROM dual) s ON (t.ID=s.ID)
WHEN NOT MATCHED THEN INSERT (ID) VALUES (s.ID);
COMMIT;
