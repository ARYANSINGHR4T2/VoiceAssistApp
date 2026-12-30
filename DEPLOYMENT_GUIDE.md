# Running the browser reader

From the repository root, run

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open [the local reader](http://127.0.0.1:8080/). Keep all four files in `web/` together when copying it to a static HTTPS host. The browser edition has no external dependencies. Node.js 24 runs its tests.

## Manual checks

1. Navigate with Tab. Verify visible focus, large text and keyboard playback.
2. Read the sample. Pause, resume, then press Escape. Confirm that the old voice stops.
3. Change the rate and voice. Start a longer passage, then restart it. Check that two passages never overlap.
4. Deny microphone access. Typed commands should remain usable. Test a single English command with permission if your browser supports recognition.
5. In a browser without voice input, check that the microphone button is disabled and the explanation is visible.

The original native prototype needs separate Android and iOS projects, permission review, feature implementation and hardware testing. There is no supported APK or mobile release.
