import { createClient } from "@libsql/client";

let client: ReturnType<typeof createClient> | null = null;

export function getDb() {
  if (!client) {
    // Use local SQLite in dev, Turso in production
    if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
      client = createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
      });
    } else {
      // Local SQLite fallback for dev
      client = createClient({
        url: "file:./mavx.db",
      });
    }
  }
  return client;
}

export async function initDb() {
  const db = getDb();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'film',
      location TEXT NOT NULL DEFAULT '',
      year INTEGER NOT NULL DEFAULT 2024,
      description TEXT NOT NULL DEFAULT '',
      story TEXT NOT NULL DEFAULT '',
      thumbnail_url TEXT NOT NULL DEFAULT '',
      thumbnail_public_id TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS project_media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      url TEXT NOT NULL,
      public_id TEXT NOT NULL DEFAULT '',
      title TEXT,
      duration TEXT,
      width INTEGER,
      height INTEGER,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Seed initial project if empty
  const result = await db.execute("SELECT COUNT(*) as count FROM projects");
  const count = (result.rows[0] as unknown as { count: number }).count;

  if (count === 0) {
    await db.execute(`
      INSERT INTO projects (slug, title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured, published)
      VALUES (
        'echoes-of-love',
        'Echoes of Love',
        'wedding',
        'Iceland',
        2024,
        'A cinematic wedding story about two souls and their unforgettable journey.',
        'Echoes of Love is a heartfelt wedding film captured in the breathtaking landscapes of Iceland. A story of love, adventure and timeless emotions.',
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80',
        '',
        1,
        1
      )
    `);

    await db.execute(`
      INSERT INTO projects (slug, title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured, published)
      VALUES (
        'beyond-time',
        'Beyond Time',
        'documentary',
        'Chennai',
        2024,
        'A documentary exploring the essence of time and human experience.',
        'Beyond Time is an introspective documentary that captures fleeting moments and the beauty in everyday life.',
        'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=1200&q=80',
        '',
        1,
        1
      )
    `);

    await db.execute(`
      INSERT INTO projects (slug, title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured, published)
      VALUES (
        'wild-heart',
        'Wild Heart',
        'film',
        'Himalayas',
        2024,
        'A cinematic film about the untamed spirit of nature and humanity.',
        'Wild Heart is a visceral exploration of the human condition set against the majestic Himalayas.',
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
        '',
        0,
        1
      )
    `);

    await db.execute(`
      INSERT INTO projects (slug, title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured, published)
      VALUES (
        'frames-of-us',
        'Frames of Us',
        'portrait',
        'Chennai',
        2023,
        'An intimate couple shoot capturing raw emotion and connection.',
        'Frames of Us tells the story of two people through the lens of vulnerability and love.',
        'https://images.unsplash.com/photo-1529636444744-adffc9135a5e?w=1200&q=80',
        '',
        0,
        1
      )
    `);

    await db.execute(`
      INSERT INTO projects (slug, title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured, published)
      VALUES (
        'urban-echoes',
        'Urban Echoes',
        'brand',
        'Mumbai',
        2023,
        'A brand film that captures the pulse of the city.',
        'Urban Echoes is a cinematic brand story told through the rhythm of city life.',
        'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200&q=80',
        '',
        0,
        1
      )
    `);

    await db.execute(`
      INSERT INTO projects (slug, title, category, location, year, description, story, thumbnail_url, thumbnail_public_id, featured, published)
      VALUES (
        'shades-of-light',
        'Shades of Light',
        'portrait',
        'Goa',
        2023,
        'A portrait series exploring light, shadow and identity.',
        'Shades of Light is a meditative portrait series that explores the interplay between light and the human form.',
        'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=1200&q=80',
        '',
        0,
        1
      )
    `);
  }

  return db;
}
