BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS compte_username_key
  ON compte (username);

ALTER TABLE salon ADD COLUMN IF NOT EXISTS nom VARCHAR(60);
ALTER TABLE salon ADD COLUMN IF NOT EXISTS code VARCHAR(8);
ALTER TABLE salon ADD COLUMN IF NOT EXISTS slots SMALLINT NOT NULL DEFAULT 4;
ALTER TABLE salon DROP CONSTRAINT IF EXISTS ck_salon_slots;
ALTER TABLE salon ADD CONSTRAINT ck_salon_slots
  CHECK (slots BETWEEN 2 AND 10);

UPDATE salon
SET nom = COALESCE(nom, 'Salon ' || id_salon)
WHERE nom IS NULL;

UPDATE salon
SET code = COALESCE(code, upper(lpad(to_hex(id_salon), 8, '0')))
WHERE code IS NULL;

ALTER TABLE salon ALTER COLUMN nom SET NOT NULL;
ALTER TABLE salon ALTER COLUMN code SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS salon_code_key
  ON salon (code);

CREATE INDEX IF NOT EXISTS idx_message_salon_date
  ON message (id_salon, sent_at DESC);

CREATE TABLE IF NOT EXISTS membre_salon (
    id_membre INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_salon INT NOT NULL,
    id_compte INT NULL,
    pseudo VARCHAR(16) NOT NULL,
    session_id VARCHAR(64) NOT NULL,
    socket_id VARCHAR(64) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_membre_salon_salon
        FOREIGN KEY (id_salon) REFERENCES salon(id_salon)
        ON DELETE CASCADE,
    CONSTRAINT fk_membre_salon_compte
        FOREIGN KEY (id_compte) REFERENCES compte(id_compte)
        ON DELETE CASCADE,
    CONSTRAINT uq_membre_salon_session
        UNIQUE (id_salon, session_id)
);

CREATE INDEX IF NOT EXISTS idx_membre_salon_compte
  ON membre_salon (id_compte);

ALTER TABLE historique ADD COLUMN IF NOT EXISTS titre VARCHAR(200);

CREATE TABLE IF NOT EXISTS bannissement (
    id_bannissement INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_salon INT NOT NULL,
    id_compte INT NULL,
    session_id VARCHAR(64) NULL,
    pseudo VARCHAR(16) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_bannissement_salon
        FOREIGN KEY (id_salon) REFERENCES salon(id_salon)
        ON DELETE CASCADE,
    CONSTRAINT fk_bannissement_compte
        FOREIGN KEY (id_compte) REFERENCES compte(id_compte)
        ON DELETE CASCADE,
    CONSTRAINT ck_bannissement_cible
        CHECK (id_compte IS NOT NULL OR session_id IS NOT NULL)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_bannissement_session
  ON bannissement (id_salon, session_id)
  WHERE session_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_bannissement_compte
  ON bannissement (id_salon, id_compte)
  WHERE id_compte IS NOT NULL;

COMMIT;
