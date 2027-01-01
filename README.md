# Bloxd Agent Blue

Bloxd Agent Blue is a static web chat app that runs a real, compact language model in the user's browser. It does not need an API key or a model-hosting server.

## Local AI

- Inference uses [WebLLM](https://github.com/mlc-ai/web-llm) and the `SmolLM2-360M-Instruct-q4f16_1-MLC` model.
- The first message downloads the runtime and model weights. The browser caches the model for later visits.
- A browser with WebGPU and about 376 MB of available GPU memory is required. If the device does not support it, the app explains that instead of returning a scripted answer.
- Carbon, Xenon, and Hydrogen are response profiles—balanced, detailed, and concise—using the same underlying model.
- `TRAINING_NOTES.json` is a small retrieval corpus supplied to the model as context. It does not train or update the model weights.
- Chat inference runs on the device. When another language is selected, generated text is sent to MyMemory for translation.

## Run locally

Serve this directory over HTTP or HTTPS; opening `index.html` as a `file://` URL may prevent WebGPU or model downloads from working. For example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. The deployed site is https://808-en.github.io/AI/.

## Project files

- `index.html` — Chat interface, code assistant, and settings.
- `script.js` — Browser model setup, chat context, retrieval, and UI behavior.
- `TRAINING_NOTES.json` — Reference notes retrieved and included in model prompts.
- `ENGLISH_AND_GRAMMAR.json` — Assistant instructions and language preferences.

The coding assistant also receives the current editor contents with the user's question (up to 4,000 characters) so it can reason about and suggest changes to the code on screen.
