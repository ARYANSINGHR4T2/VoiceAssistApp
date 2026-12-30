const assert = require('node:assert/strict')
const test = require('node:test')
const { commandFor, splitText, createReader } = require('../web/reader')

function fixture() {
  const parts = []
  const engine = { speak: part => parts.push(part), cancel() {}, resume() {}, pause() {} }
  class Utterance { constructor(text) { this.text = text } }
  const reader = createReader(engine, Utterance, () => {})
  return { parts, reader }
}

test('only supported exact commands are recognized', () => {
  assert.equal(commandFor(' READ   aloud! '), 'read')
  assert.equal(commandFor('stop.'), 'stop')
  for (const phrase of ['please stop', 'call someone', 'constructor', 'send message', '']) {
    assert.equal(commandFor(phrase), null)
  }
})

test('split text at word boundaries and keep surrogate pairs intact', () => {
  assert.deepEqual(splitText('one   two three', 7), ['one two', 'three'])
  assert.deepEqual(splitText('😀'.repeat(4), 2), ['😀😀', '😀😀'])
  assert.deepEqual(splitText('   '), [])
})

test('read in order using the selected voice and speed', () => {
  const { reader, parts } = fixture()
  reader.read('hi '.repeat(56), { lang: 'en-IN' }, 1.5)
  assert.equal(parts.length, 1)
  assert.equal(parts[0].lang, 'en-IN')
  assert.equal(parts[0].rate, 1.5)
  parts[0].onend()
  assert.equal(parts.length, 2)
  parts[1].onend()
  assert.equal(reader.state, 'idle')
})

test('old callbacks cannot interrupt a new reading', () => {
  const { reader, parts } = fixture()
  reader.read('first '.repeat(60))
  reader.stop()
  reader.read('second')
  parts[0].onend()
  parts[0].onerror()
  assert.equal(reader.state, 'reading')
  assert.equal(parts.length, 2)
  parts[1].onerror()
  assert.equal(reader.state, 'idle')
})

test('pause across a chunk boundary and continue once', () => {
  const { reader, parts } = fixture()
  reader.read('word '.repeat(40))
  reader.pause()
  parts[0].onend()
  assert.equal(parts.length, 1)
  reader.resume()
  reader.resume()
  assert.equal(parts.length, 2)
  reader.stop()
  assert.equal(reader.state, 'idle')
})

test('paced reading can pause, resume and stop without a speech engine', () => {
  let callback, phrase, duration
  const timers = {
    setTimeout(fn, delay) { callback = fn; duration = delay; return 1 },
    clearTimeout() { callback = null }
  }
  const reader = require('../web/reader').createPacedReader(() => {}, p => { phrase = p }, timers)
  reader.read('first '.repeat(9) + 'second', null, 1)
  assert.match(phrase, /^first/)
  assert.equal(duration, 9 * 360)
  reader.pause()
  assert.equal(callback, null)
  reader.resume()
  callback()
  assert.equal(phrase, 'second')
  callback()
  assert.equal(reader.state, 'idle')
  reader.read('a new phrase', null, 2)
  assert.equal(duration, 750)
  reader.stop()
  assert.equal(phrase, '')
  assert.equal(callback, null)
})
