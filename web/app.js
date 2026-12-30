const $ = id => document.getElementById(id)
const text = $('text')
const synth = window.speechSynthesis
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
let reader
let recognition = null
let voices = []

function updateCount() {
  const words = text.value.trim().match(/\S+/g)?.length || 0
  $('count').textContent = words + (words === 1 ? ' word' : ' words')
  $('sample').disabled = !!text.value
}
text.oninput = () => {
  if (reader && (reader.state !== 'idle' || !$('phrase').hidden)) reader.stop()
  updateCount()
}
$('sample').onclick = () => {
  text.value = 'The first train of the morning curved around the lake. From the window, the mountains looked like islands floating above the mist.'
  updateCount()
  text.focus()
}
updateCount()

function size(large) {
  document.documentElement.classList.toggle('large', large)
  $('large').setAttribute('aria-pressed', String(large))
}
$('large').onclick = () => size(!document.documentElement.classList.contains('large'))

function updateControls(state, message) {
  $('status').textContent = message
  $('pause').disabled = $('stop').disabled = state === 'idle'
  $('pause').textContent = state === 'paused' ? 'Resume' : 'Pause'
  $('play').textContent = state === 'idle' ? (reader === paced ? 'Read on screen' : 'Read aloud') : 'Restart'
}
const paced = createPacedReader(updateControls, phrase => {
  $('phrase').hidden = !phrase
  $('phrase').textContent = phrase
})
let audioReader
if (synth && window.SpeechSynthesisUtterance) {
  audioReader = createReader(synth, window.SpeechSynthesisUtterance, (state, message, failed) => {
    if (failed && reader === audioReader) {
      $('modeInfo').hidden = false
      $('voice').value = 'screen'
      reader = paced
      reader.read(text.value, null, Number($('rate').value))
      return
    }
    updateControls(state, message)
  })
  function loadVoices() {
    const select = $('voice')
    const selected = select.value
    select.replaceChildren(new Option('System default', ''), new Option('On-screen only', 'screen'))
    voices = synth.getVoices()
    for (const voice of voices) {
      const label = voice.name + ' · ' + voice.lang + (voice.localService ? ' · local' : ' · network')
      select.add(new Option(label, voice.voiceURI))
    }
    if (selected === 'screen' || voices.some(v => v.voiceURI === selected)) select.value = selected
  }
  loadVoices()
  synth.onvoiceschanged = loadVoices
} else {
  $('voice').replaceChildren(new Option('On-screen only', 'screen'))
  $('modeInfo').hidden = false
}
reader = audioReader || paced
updateControls('idle', 'Ready')
$('voice').onchange = () => {
  reader.stop()
  reader = $('voice').value === 'screen' ? paced : audioReader
  $('modeInfo').hidden = !!audioReader
  updateControls('idle', 'Ready')
}
$('play').onclick = () => {
  recognition?.abort()
  reader.read(text.value, voices.find(v => v.voiceURI === $('voice').value), Number($('rate').value))
}
$('pause').onclick = () => reader.state === 'paused' ? reader.resume() : reader.pause()
$('stop').onclick = () => reader.stop()

function execute(input) {
  const action = commandFor(input)
  if (!action) {
    $('heard').textContent = 'Unknown command. Try “read” or “stop”.'
    return
  }
  $('heard').textContent = 'Command received — ' + action
  if (action.endsWith('text')) return size(action === 'larger text')
  if (action === 'read') $('play').click()
  else if (action === 'faster' || action === 'slower') {
    const rate = $('rate')
    const delta = action === 'faster' ? 1 : -1
    rate.selectedIndex = Math.max(0, Math.min(rate.length - 1, rate.selectedIndex + delta))
    $('heard').textContent = 'Next reading at ' + rate.value + '×'
  } else reader[action]()
}
$('command').onsubmit = event => {
  event.preventDefault()
  execute($('words').value)
  $('words').value = ''
}

if (!Recognition) {
  $('mic').disabled = true
  $('micInfo').textContent = 'Speech input is unavailable in this browser. Use typed commands.'
}
$('mic').onclick = () => {
  if (recognition) return recognition.abort()
  const mic = new Recognition()
  recognition = mic
  mic.lang = 'en-US'
  mic.continuous = false
  mic.interimResults = false
  $('mic').textContent = 'Cancel listening'
  $('heard').textContent = 'Listening…'
  let result = false
  mic.onresult = event => {
    if (!result && recognition === mic) {
      result = true
      execute(event.results[0][0].transcript)
    }
  }
  mic.onerror = event => {
    if (!result) $('heard').textContent = event.error === 'aborted' ? 'Cancelled.' : 'Could not listen. Type a command instead.'
    result = true
  }
  mic.onend = () => {
    if (recognition !== mic) return
    if (!result) $('heard').textContent = 'No command heard.'
    recognition = null
    $('mic').textContent = 'Listen for one command'
  }
  try { mic.start() } catch {
    mic.onerror({})
    mic.onend()
  }
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    recognition?.abort()
    reader?.stop()
  }
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault()
    $('play').click()
  }
})
window.addEventListener('pagehide', () => {
  recognition?.abort()
  reader?.stop()
})
