// A run number keeps late events from a cancelled utterance out of a new reading.
function splitText(text, limit = 160) {
  const chunks = []
  let current = ''
  for (const word of text.trim().split(/\s+/u)) {
    if (!word) continue
    if (current && current.length + word.length + 1 > limit) {
      chunks.push(current)
      current = ''
    }
    if (word.length > limit) {
      const letters = Array.from(word)
      for (let i = 0; i < letters.length; i += limit) chunks.push(letters.slice(i, i + limit).join(''))
    } else {
      current += (current ? ' ' : '') + word
    }
  }
  if (current) chunks.push(current)
  return chunks
}

function commandFor(input) {
  const command = input.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' ')
  const commands = ['read', 'pause', 'resume', 'stop', 'faster', 'slower', 'larger text', 'normal text']
  if (command === 'read aloud') return 'read'
  return commands.includes(command) ? command : null
}

function createReader(engine, Utterance, render) {
  let run = 0
  let state = 'idle'
  let pending = null
  function set(next, message) {
    state = next
    render(state, message)
  }
  function stop() {
    run++
    pending = null
    if (state === 'paused') engine.resume()
    engine.cancel()
    set('idle', 'Stopped')
  }
  function read(text, voice, rate) {
    const chunks = splitText(text)
    stop()
    if (!chunks.length) return set('idle', 'Enter text to start reading.')
    const active = run
    let index = 0
    function next() {
      if (active !== run) return
      if (index >= chunks.length) return set('idle', 'Finished reading.')
      if (state === 'paused') {
        pending = next
        return
      }
      const part = new Utterance(chunks[index++])
      if (voice) {
        part.voice = voice
        part.lang = voice.lang
      }
      part.rate = rate
      part.onend = next
      part.onerror = () => {
        if (active === run) {
          run++
          set('idle', 'Playback failed. Try the system voice or another browser.')
        }
      }
      set('reading', 'Reading part ' + index + ' of ' + chunks.length)
      try { engine.speak(part) } catch { part.onerror() }
    }
    next()
  }
  function pause() {
    if (state !== 'reading') return
    set('paused', 'Paused')
    engine.pause()
  }
  function resume() {
    if (state !== 'paused') return
    set('reading', 'Reading')
    const next = pending
    pending = null
    engine.resume()
    if (next) next()
  }
  return { read, stop, pause, resume, get state() { return state } }
}

if (typeof module !== 'undefined') module.exports = { splitText, commandFor, createReader }
