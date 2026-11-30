import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Database from 'better-sqlite3'

vi.mock('electron', () => ({
  app: { getPath: () => '' }
}))
vi.mock('../src/main/db/db.js', () => ({
  getDb: () => null
}))

import { __test__ } from '../src/main/cloud-sync.js'

const { replaceRows, readMap, readHandouts, writeMap, writeAtomic, mapPath, handoutPath } = __test__

function createCascadeFixture() {
  const db = new Database(':memory:')
  db.pragma('foreign_keys = ON')
  db.exec(`
    CREATE TABLE notes (
      id INTEGER PRIMARY KEY,
      content TEXT NOT NULL DEFAULT '',
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE note_tags (
      note_id INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      tag_id INTEGER NOT NULL,
      PRIMARY KEY (note_id, tag_id)
    );
    CREATE TABLE note_attachments (
      id INTEGER PRIMARY KEY,
      note_id INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      file_path TEXT NOT NULL
    );
    CREATE TABLE desktop_stickies (
      id TEXT PRIMARY KEY,
      note_id INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE
    );
    CREATE TABLE note_reminders (
      id TEXT PRIMARY KEY,
      note_id INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE
    );
    CREATE TABLE note_templates (
      id INTEGER PRIMARY KEY,
      content TEXT NOT NULL DEFAULT '',
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE template_tags (
      template_id INTEGER NOT NULL REFERENCES note_templates(id) ON DELETE CASCADE,
      tag_id INTEGER NOT NULL,
      PRIMARY KEY (template_id, tag_id)
    );
  `)
  db.prepare('INSERT INTO notes (id, content, updated_at) VALUES (1, ?, ?)').run('local', 1)
  db.prepare('INSERT INTO note_tags (note_id, tag_id) VALUES (1, 9)').run()
  db.prepare('INSERT INTO note_attachments (id, note_id, file_path) VALUES (1, 1, ?)').run('a.png')
  db.prepare('INSERT INTO desktop_stickies (id, note_id) VALUES (?, 1)').run('sticky-1')
  db.prepare('INSERT INTO note_reminders (id, note_id) VALUES (?, 1)').run('reminder-1')
  db.prepare('INSERT INTO note_templates (id, content, updated_at) VALUES (1, ?, ?)').run(
    'template',
    1
  )
  db.prepare('INSERT INTO template_tags (template_id, tag_id) VALUES (1, 3)').run()
  return db
}

describe('cloud-sync replaceRows', () => {
  it('updates notes without cascading related local rows', () => {
    const db = createCascadeFixture()
    replaceRows(db, 'notes', [{ id: 1, content: 'from-cloud', updated_at: 99 }])

    expect(db.prepare('SELECT content, updated_at FROM notes WHERE id = 1').get()).toEqual({
      content: 'from-cloud',
      updated_at: 99
    })
    expect(db.prepare('SELECT COUNT(*) AS n FROM note_tags').get().n).toBe(1)
    expect(db.prepare('SELECT COUNT(*) AS n FROM note_attachments').get().n).toBe(1)
    expect(db.prepare('SELECT COUNT(*) AS n FROM desktop_stickies').get().n).toBe(1)
    expect(db.prepare('SELECT COUNT(*) AS n FROM note_reminders').get().n).toBe(1)
    db.close()
  })

  it('updates templates without cascading template_tags', () => {
    const db = createCascadeFixture()
    replaceRows(db, 'note_templates', [{ id: 1, content: 'cloud-template', updated_at: 7 }])

    expect(db.prepare('SELECT content FROM note_templates WHERE id = 1').get().content).toBe(
      'cloud-template'
    )
    expect(db.prepare('SELECT COUNT(*) AS n FROM template_tags').get().n).toBe(1)
    db.close()
  })

  it('inserts a new note id when absent', () => {
    const db = createCascadeFixture()
    replaceRows(db, 'notes', [{ id: 2, content: 'new', updated_at: 2 }])
    expect(db.prepare('SELECT COUNT(*) AS n FROM notes').get().n).toBe(2)
    expect(db.prepare('SELECT content FROM notes WHERE id = 2').get().content).toBe('new')
    db.close()
  })

  it('builds upsert SQL with ON CONFLICT instead of replace-style insert', () => {
    const source = readFileSync(new URL('../src/main/cloud-sync.js', import.meta.url), 'utf8')
    expect(source).not.toMatch(/INSERT OR REPLACE INTO/i)
    expect(source).toMatch(/ON CONFLICT\(/)
  })
})

describe('cloud-sync readMap', () => {
  let root
  let previous

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'yunzhao-cloud-sync-'))
    previous = process.env.LOCALAPPDATA
    process.env.LOCALAPPDATA = root
  })

  afterEach(() => {
    process.env.LOCALAPPDATA = previous
    rmSync(root, { recursive: true, force: true })
  })

  it('returns empty object when map is absent so first sync can POST', () => {
    expect(readMap('acct-1')).toEqual({})
  })

  it('returns null and backs up corrupt map instead of pretending empty', () => {
    expect(readMap('acct-2')).toEqual({})
    const userDir = join(root, 'Yunzhao', 'users', 'acct-2')
    writeFileSync(join(userDir, 'cloud-notes.json'), '{not-json', 'utf8')

    expect(readMap('acct-2')).toBeNull()
    const backups = readdirSync(userDir).filter((name) =>
      name.startsWith('cloud-notes.json.corrupt-')
    )
    expect(backups).toHaveLength(1)
    expect(readFileSync(join(userDir, backups[0]), 'utf8')).toBe('{not-json')
  })

  it('returns null for non-object JSON', () => {
    expect(readMap('acct-3')).toEqual({})
    writeFileSync(join(root, 'Yunzhao', 'users', 'acct-3', 'cloud-notes.json'), '"oops"', 'utf8')
    expect(readMap('acct-3')).toBeNull()
  })

  it('returns parsed map when valid', () => {
    expect(readMap('acct-4')).toEqual({})
    writeFileSync(
      join(root, 'Yunzhao', 'users', 'acct-4', 'cloud-notes.json'),
      JSON.stringify({ id: 42 }),
      'utf8'
    )
    expect(readMap('acct-4')).toEqual({ id: 42 })
  })
})

describe('cloud-sync writeAtomic', () => {
  let root

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'yunzhao-atomic-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  it('replaces the destination and leaves no temp file behind', () => {
    const target = join(root, 'session.bin')
    writeFileSync(target, Buffer.from('old'))
    writeAtomic(target, Buffer.from('new-session'))
    expect(readFileSync(target)).toEqual(Buffer.from('new-session'))
    expect(readdirSync(root).filter((name) => name.includes('.tmp'))).toEqual([])
    expect(existsSync(target)).toBe(true)
  })
})

describe('cloud-sync writeMap', () => {
  let root
  let previous

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'yunzhao-write-map-'))
    previous = process.env.LOCALAPPDATA
    process.env.LOCALAPPDATA = root
  })

  afterEach(() => {
    process.env.LOCALAPPDATA = previous
    rmSync(root, { recursive: true, force: true })
  })

  it('writes via temp+rename and leaves no temp file behind', () => {
    writeMap('acct-map', { id: 7 })
    const path = mapPath('acct-map')
    expect(JSON.parse(readFileSync(path, 'utf8'))).toEqual({ id: 7 })
    const dir = join(root, 'Yunzhao', 'users', 'acct-map')
    expect(readdirSync(dir).filter((name) => name.includes('.tmp'))).toEqual([])
  })
})

describe('cloud-sync readHandouts', () => {
  let root
  let previous

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'yunzhao-handouts-'))
    previous = process.env.LOCALAPPDATA
    process.env.LOCALAPPDATA = root
  })

  afterEach(() => {
    process.env.LOCALAPPDATA = previous
    rmSync(root, { recursive: true, force: true })
  })

  it('returns empty object when handouts file is absent', () => {
    expect(readHandouts('acct-h1')).toEqual({})
  })

  it('returns null and backs up corrupt handouts instead of empty object', () => {
    expect(readHandouts('acct-h2')).toEqual({})
    const path = handoutPath('acct-h2')
    writeFileSync(path, '{broken', 'utf8')
    expect(readHandouts('acct-h2')).toBeNull()
    const dir = join(root, 'Yunzhao', 'users', 'acct-h2')
    const backups = readdirSync(dir).filter((name) => name.startsWith('handouts.json.corrupt-'))
    expect(backups).toHaveLength(1)
    expect(readFileSync(join(dir, backups[0]), 'utf8')).toBe('{broken')
  })

  it('returns null for non-object JSON', () => {
    expect(readHandouts('acct-h3')).toEqual({})
    writeFileSync(handoutPath('acct-h3'), '[]', 'utf8')
    expect(readHandouts('acct-h3')).toBeNull()
  })

  it('returns parsed handouts when valid', () => {
    writeFileSync(handoutPath('acct-h4'), JSON.stringify({ a: 1 }), 'utf8')
    expect(readHandouts('acct-h4')).toEqual({ a: 1 })
  })
})

describe('cloud-sync handouts fail-closed + writeMap usage', () => {
  it('aborts upload/sync on null handouts and writes map atomically', () => {
    const source = readFileSync(new URL('../src/main/cloud-sync.js', import.meta.url), 'utf8')
    expect(source).toMatch(/const handouts = readHandouts\(session\.id\)\s*\n\s*if \(handouts == null\) return false/)
    expect(source).toMatch(/if \(handouts == null\) return/)
    expect(source).not.toMatch(/readHandouts\(session\.id\)\s*\|\|\s*\{\}/)
    expect(source).not.toMatch(/if \(!handouts\) handouts = \{\}/)
    expect(source).toMatch(/function writeMap\(/)
    expect(source).toMatch(/writeAtomic\(mapPath\(id\),\s*JSON\.stringify\(data\)\)/)
    expect(source).not.toMatch(/writeFileSync\(mapPath\(/)
  })
})
