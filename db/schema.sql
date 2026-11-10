-- Registro de cargas do app treino. Rodar uma vez no banco Neon.
CREATE TABLE IF NOT EXISTS sessoes (
  id         bigserial PRIMARY KEY,
  aluno      text NOT NULL CHECK (aluno IN ('karla','vinicius')),
  treino_id  text NOT NULL CHECK (treino_id ~ '^[A-Z]$'),
  titulo     text NOT NULL CHECK (char_length(titulo) <= 120),
  feito_em   timestamptz NOT NULL DEFAULT now(),
  cliente_id uuid UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS cargas (
  sessao_id  bigint NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
  ordem      smallint NOT NULL,
  exercicio  text NOT NULL CHECK (char_length(exercicio) <= 80),
  carga_kg   numeric(5,1) NOT NULL CHECK (carga_kg BETWEEN 0 AND 999),
  PRIMARY KEY (sessao_id, ordem)
);

CREATE INDEX IF NOT EXISTS sessoes_aluno_feito_idx ON sessoes (aluno, feito_em DESC);
CREATE INDEX IF NOT EXISTS cargas_exercicio_idx ON cargas (exercicio);
