CREATE TABLE compte (
    id_compte INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(16) NOT NULL UNIQUE,
    pseudo VARCHAR(16) NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE salon (
    id_salon INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_compte INT NOT NULL,
    nom VARCHAR(60) NOT NULL,
    code VARCHAR(8) NOT NULL UNIQUE,
    status SMALLINT NOT NULL DEFAULT 1 CHECK (status IN (0, 1)),
    slots SMALLINT NOT NULL DEFAULT 4 CHECK (slots BETWEEN 2 AND 10),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_salon_compte
        FOREIGN KEY (id_compte) REFERENCES compte(id_compte)
        ON DELETE CASCADE
);

CREATE TABLE membre_salon (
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

CREATE INDEX idx_membre_salon_compte ON membre_salon (id_compte);

CREATE TABLE bannissement (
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

CREATE UNIQUE INDEX uq_bannissement_session
  ON bannissement (id_salon, session_id)
  WHERE session_id IS NOT NULL;

CREATE UNIQUE INDEX uq_bannissement_compte
  ON bannissement (id_salon, id_compte)
  WHERE id_compte IS NOT NULL;

CREATE TABLE video (
    id_video INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_salon INT NOT NULL,
    url TEXT NOT NULL,
    rang INT NOT NULL CHECK (rang >= 1),
    CONSTRAINT fk_video_salon
        FOREIGN KEY (id_salon) REFERENCES salon(id_salon)
        ON DELETE CASCADE,
    CONSTRAINT uq_video_salon_rang
        UNIQUE (id_salon, rang) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE message (
    id_message INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_salon INT NOT NULL,
    id_compte INT NULL,
    contenu TEXT NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_message_salon
        FOREIGN KEY (id_salon) REFERENCES salon(id_salon)
        ON DELETE CASCADE,
    CONSTRAINT fk_message_compte
        FOREIGN KEY (id_compte) REFERENCES compte(id_compte)
        ON DELETE SET NULL
);

CREATE INDEX idx_message_salon_date ON message (id_salon, sent_at DESC);

CREATE TABLE historique (
    id_historique INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_compte INT NOT NULL,
    id_video INT NULL,
    video_url TEXT NOT NULL,
    titre VARCHAR(200),
    watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_historique_compte
        FOREIGN KEY (id_compte) REFERENCES compte(id_compte)
        ON DELETE CASCADE,
    CONSTRAINT fk_historique_video
        FOREIGN KEY (id_video) REFERENCES video(id_video)
        ON DELETE SET NULL
);