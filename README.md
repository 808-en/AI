# Bloxd.AI

Bloxd.AI is a static web chat app that runs a real, compact language model in the user's browser. It does not need an API key or a model-hosting server.

## Local AI

- Automatic mode uses [WebLLM](https://github.com/mlc-ai/web-llm) and the `SmolLM2-360M-Instruct-q4f16_1-MLC` model when WebGPU is available, then falls back to CPU inference if WebGPU is missing or fails.
- The CPU fallback uses [Transformers.js](https://github.com/huggingface/transformers.js) with `onnx-community/SmolLM2-135M-Instruct-ONNX` quantized to q4 and runs through WASM.
- The first use downloads the selected runtime and model weights. The browser caches model files for later use. CPU generation works without WebGPU but is slower.
- WebGPU can be forced from Settings; it is marked Beta and may not work on every browser/device.
- Carbon, Xenon, and Hydrogen are response profiles—balanced, detailed, and concise—using the same underlying model.
- `TRAINING_NOTES.json` is a small retrieval corpus supplied to the model as context. It does not train or update the model weights.
- To add reference material, append an object to `TRAINING_NOTES.json`'s `submissions` array with a unique `id`, `category`, `keywords` array, and `content`; optional `links` are shown as sources. Use the `Coding` category for notes intended for the coding agent. Keep the JSON valid.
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
- `themes.css` — Available color themes, selected in Settings under the Theme tab.
- `logo.jpg`, `loading.gif`, `thinking.gif` — Optional branding and AI status animations; fallback behavior is used until these assets are added. The first-chat screen also shows four random suggestions from a bank of 30.
- `TRAINING_NOTES.json` — Reference notes retrieved and included in model prompts.
- `ENGLISH_AND_GRAMMAR.json` — Assistant instructions and language preferences.
- `credits.html` — Credits page scaffold with empty acknowledgement slots.

The coding assistant also receives the current editor contents with the user's question (up to 4,000 characters) so it can reason about and suggest changes to the code on screen.
Settings includes Theme, AI, and General tabs; the Theme tab offers six color palettes and 100 searchable Google Fonts. General preferences include the voxel grid background, compact layout, and reduced motion.

Type `///Knowledge` into either chat to print the full loaded `TRAINING_NOTES.json` and `ENGLISH_AND_GRAMMAR.json`. These are reference files provided as prompt context, not data the model learned by changing its weights.
