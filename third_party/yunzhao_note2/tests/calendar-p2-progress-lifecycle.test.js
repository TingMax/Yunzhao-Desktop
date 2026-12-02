import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8')

describe('calendar P2 progress / lifecycle fixes', () => {
  it('NoteResultDialog refreshes when the open note changes and uses 修改 in edit mode', () => {
    const dialog = read('src/renderer/src/components/note/NoteResultDialog.vue')

    expect(dialog).toContain('async function syncOpenState()')
    expect(dialog).toContain('() => [props.note?.id, props.completion]')
    expect(dialog).toContain("return hasExistingProgress.value ? '修改处理结果 / 进度' : '补充处理结果 / 进度'")
    expect(dialog).toContain("hasExistingProgress ? '修改处理结果' : '补充处理结果'")
  })

  it('NoteList settles the result dialog on unmount and reopens after progress conflicts', () => {
    const list = read('src/renderer/src/components/list/NoteList.vue')

    expect(list).toContain('finishCompletionResult(null)')
    expect(list).toContain('statusActions.dispose()')
    expect(list.indexOf('finishCompletionResult(null)')).toBeLessThan(list.indexOf('statusActions.dispose()'))
    expect(list).toContain('function isProgressConflict(error)')
    expect(list).toContain('draftOverride = null')
    expect(list).toContain('window.api.getNote(current.id)')
  })

  it('MonthWorkspace keeps typed progress drafts across conflicts', () => {
    const workspace = read('src/renderer/src/components/month/MonthWorkspace.vue')

    expect(workspace).toContain('function isProgressConflict(error)')
    expect(workspace).toContain('draftOverride = null')
    expect(workspace).toContain('window.api.getNote(current.id)')
    expect(workspace).toContain('draft = text')
  })

  it('quick-create input and count badge stop dblclick from opening the day panel', () => {
    const grid = read('src/renderer/src/components/month/MonthCalendarGrid.vue')

    expect(grid).toContain('@dblclick.stop="emit(\'preview-open-day-panel\', day)"')
    expect(grid).toMatch(/class="month-day-cell__quick-create"[\s\S]*@dblclick\.stop/)
    expect(grid).toMatch(/class="month-day-cell__count"[\s\S]*@dblclick\.stop/)
  })

  it('SearchResultCard shows progress/result and only purges soft-deleted notes', () => {
    const card = read('src/renderer/src/components/list/SearchResultCard.vue')

    expect(card).toContain('class="src-progress"')
    expect(card).toContain("progressDone ? '结果' : '进度'")
    expect(card).toContain('v-if="note.is_deleted"')
    expect(card).toContain('彻底删除')
  })

  it('StatusRing stays focusable while busy so modal focus can return to it', () => {
    const ring = read('src/renderer/src/components/list/StatusRing.vue')

    expect(ring).toContain(":disabled=\"!actionable\"")
    expect(ring).toContain(":aria-disabled=\"busy || undefined\"")
    expect(ring).toContain(":aria-busy=\"busy || undefined\"")
    expect(ring).not.toContain(':disabled="!actionable || busy"')
  })

  it('new notes assign the next sort_order slot instead of always writing 0', () => {
    const notes = read('src/main/db/db-notes.js')

    expect(notes).toContain('function nextNoteSortOrder(isPinned)')
    expect(notes).toContain('MAX(sort_order) AS max_order FROM notes WHERE is_deleted = 0 AND is_pinned = ?')
    expect(notes).toContain('resolvedSortOrder')
    expect(notes).toContain('nextNoteSortOrder(pinned)')
  })

  it('permanent purge requires a soft-deleted note', () => {
    const images = read('src/main/db/db-images.js')

    expect(images).toContain('SELECT id, is_deleted FROM notes WHERE id = ?')
    expect(images).toContain("throw new Error('只能彻底删除已删除的待办')")
    expect(images).toContain('DELETE FROM notes WHERE id = ? AND is_deleted = 1')
  })

  it('completed event bars use the completion semantic color for progress text', () => {
    const bar = read('src/renderer/src/components/month/MonthEventBar.vue')

    expect(bar).toContain(":class=\"{ 'is-done': note.status === 'completed' }\"")
    expect(bar).toContain('.month-event-bar__progress.is-done')
    expect(bar).toContain('color: var(--ui-status-completed);')
  })
})
