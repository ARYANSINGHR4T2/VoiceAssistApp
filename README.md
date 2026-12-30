# VoiceAssist

A keyboard-accessible reading tool for listening to notes, long paragraphs and drafts. Paste text, choose a voice and change the reading speed. Try typed commands or opt in to one spoken command at a time.

[Download the reader](https://github.com/ARYANSINGHR4T2/VoiceAssistApp/archive/refs/heads/main.zip) · [Playback logic](web/reader.js) · [Tests](tests/reader.test.cjs)

## Try it

Extract the ZIP, open `web/index.html` in a browser and choose **Try a sample** → **Read aloud**. No account or package install is required. Some browsers require localhost or HTTPS for microphone input. The [local guide](DEPLOYMENT_GUIDE.md) includes a server command.

| Action | Controls |
| --- | --- |
| Play or restart | Ctrl / ⌘ + Enter, or `read` |
| Pause and continue | `pause` and `resume` |
| Stop | Escape, or `stop` |
| Change the next reading | `faster` and `slower` |
| Adjust text size | `larger text` and `normal text` |

Choose **On-screen only** to read short phrases at your own pace without audio. If speech output fails, the reader switches to this mode and explains why.

The reader breaks text into short utterances. A run number protects a new reading from callbacks left over after cancellation. All controls are available without a microphone. Speech availability, pause behavior and voices depend on the browser and operating system.

## Privacy and scope

The web page has no backend, analytics or saved reading history. The browser or operating system may use network services for voices and speech recognition. Choose a local voice and avoid confidential text. Microphone input requires a separate action for each command.

This is a reading aid. It cannot contact emergency services, control calls, send messages or manage other apps.

## Development

Run `npm test` with Node.js 24 to test chunking, supported commands, interruption and pause handling with a simulated speech engine. Perform the [manual audio checks](DEPLOYMENT_GUIDE.md) with real voices before relying on playback in a particular browser.

The original React Native experiment remains in `App.js`, `index.js` and `src/` for reference. Its platform projects are incomplete. The supported entry point is [web/index.html](web/index.html).
