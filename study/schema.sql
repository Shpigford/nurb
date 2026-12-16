CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY, ticket TEXT UNIQUE, started INTEGER DEFAULT (unixepoch()) NOT NULL,
  sequence TEXT NOT NULL, edition INTEGER NOT NULL DEFAULT 1, next_game INTEGER
);
CREATE TABLE IF NOT EXISTS votes (
  game INTEGER NOT NULL REFERENCES games(id), position INTEGER NOT NULL,
  job TEXT NOT NULL, a TEXT NOT NULL, b TEXT NOT NULL,
  choice TEXT NOT NULL CHECK(choice IN ('A','B','neither','skip')), PRIMARY KEY(game,position)
);
CREATE INDEX IF NOT EXISTS games_active ON games(started) WHERE ticket IS NOT NULL;
CREATE INDEX IF NOT EXISTS votes_by_job ON votes(job,a,b);
CREATE TRIGGER IF NOT EXISTS expire_ids AFTER INSERT ON games WHEN new.id % 100 = 0
BEGIN
  UPDATE games SET ticket=NULL WHERE ticket IS NOT NULL AND started<unixepoch()-2592000;
END;
