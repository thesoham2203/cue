# Graph Report - cue  (2026-12-29)

## Corpus Check
- 100 files · ~69,891 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .jsonl 1, .LICENSE 1)

## Summary
- 1059 nodes · 1834 edges · 72 communities (63 shown, 9 thin omitted)
- Extraction: 91% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 155 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- LLM Streaming & Meeting Memory
- Cloud Batch Audio Pipeline
- Local Whisper Transcriber
- Patch Agent CI Workflow
- Main CI Workflow
- STT Streaming & WAV Utils
- Electron Main Process Shell
- Meeting Store & Whisper Catalog
- AppLink Paths & Consent Helpers
- Renderer Chat & Transcript UI
- Whisper Runtime Downloader
- Whisper Runtime Locator & IPC
- Release CI Workflow
- AppLink Host Integration
- Persistent File Settings Store
- AppLink Wire Protocol
- Overlay UI Screenshot Concepts
- Onboarding Tutorial Screenshot
- OpenAI-Compatible Provider Config
- Zoom Settings Screenshot
- Prompt Builder & Profile Context
- AppLink Event Ring Buffer
- Preload Bridge & Shortcuts
- Whisper Model Download Manager
- AppLink Client RPC
- Static Verification Script
- Interview Context Builder
- AppLink Server Runtime
- Executable Icon Patcher
- Build & Windows Support Tests
- Main Process STT Orchestration
- Package NPM Scripts
- Electron Binary Renamer
- Whisper Model Manager Tests
- Whisper Server Session Tests
- Renderer STT Autofill & Toast
- Transcript Store & Regressions
- Architecture Docs & Conventions
- Package Metadata
- Runtime NPM Dependencies
- Build & Lint DevDependencies
- Product Overview & Security Docs
- Settings Store Encryption Tests
- AppLink Consent Store
- Zoom Capture Mode Screenshot
- Screen Capture & Timeout Guard
- Gemini Model Config Tests
- App Icon Builder Script
- CUDA GPU Detection
- Renderer Opacity & Settings Form
- Audio Capture Architecture Docs
- Whisper Runtime Verifier
- Pack Hook & Resume Entry
- Renderer AI Streaming View
- Renderer Audio Test Controls
- Renderer Shortcut Recorder
- Renderer Whisper Settings UI
- Resume & JD Document Parsing
- Whisper & MiniMax Docs
- Overlay HTML Shell & CSP
- Renderer Settings Save Flow
- AppLink Protocol Docs
- ESLint Configuration
- AudioWorklet PCM Processor
- AppLink Consent UI & Trust
- Renderer Sidebar Toggle
- AppLink Instance Discovery
- Gemini Batch Transcription
- Renderer Markdown Escaping
- Question Completion Detector

## God Nodes (most connected - your core abstractions)
1. `WhisperModelManager` - 18 edges
2. `AppLinkClient` - 17 edges
3. `AppLinkServer` - 17 edges
4. `LocalWhisperTranscriber` - 14 edges
5. `UtteranceSegmenter` - 14 edges
6. `ConsentStore` - 13 edges
7. `scripts` - 12 edges
8. `OpenAIRealtimeSTT` - 12 edges
9. `DeepgramStreamingSTT` - 12 edges
10. `WhisperServerSession` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Local whisper.cpp Settings Card` --implements--> `Local whisper.cpp Transcription`  [INFERRED]
  renderer/index.html → README.md
- `startLocalWhisper()` --calls--> `LocalWhisperTranscriber`  [EXTRACTED]
  main.js → src/local-whisper-transcriber.js
- `startLocalWhisper()` --calls--> `requireWhisperModel()`  [EXTRACTED]
  main.js → src/whisper-model-catalog.js
- `createWindow()` --calls--> `recordEvent()`  [EXTRACTED]
  main.js → src/applink.js
- `startCloudBatch()` --calls--> `CloudBatchTranscriber`  [EXTRACTED]
  main.js → src/cloud-batch-transcriber.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Two-Channel VAD, Utterance Segmentation & Onset Timestamp Pipeline** — system_renderer_audio_capture, system_adaptive_vad, system_audio_ring_buffer, system_utterance_segmenter, system_onset_timestamp_propagation [EXTRACTED 1.00]
- **Overlay Stealth & Screen-Share Exclusion Stack** — system_toolbar_window_decision, system_content_protection, system_same_title_trick, readme_wda_excludefromcapture, renderer_index_consent_modal [INFERRED 0.95]
- **AppLink Out-of-Process Inspection & Consent Flow** — vendor_app_link_readme_applink_server, vendor_app_link_readme_consent_model, vendor_app_link_readme_trust_boundary, renderer_index_consent_modal, renderer_index_applink_callers [INFERRED 0.85]

## Communities (72 total, 9 thin omitted)

### Community 0 - "LLM Streaming & Meeting Memory"
Cohesion: 0.05
Nodes (61): answerText(), buildOpenAIMessages(), CLEAN_STOPS, _clientCache, CUT_NOTES, DEFAULT_MODELS, doneWatcher(), EMPTY_MESSAGES (+53 more)

### Community 1 - "Cloud Batch Audio Pipeline"
Cohesion: 0.07
Nodes (12): CHANNELS, CloudBatchTranscriber, isPublishable(), UtteranceSegmenter, AdaptiveVAD, AudioRingBuffer, assert, test (+4 more)

### Community 2 - "Local Whisper Transcriber"
Cohesion: 0.07
Nodes (11): CHANNELS, LocalWhisperTranscriber, buildMultipartBody(), crypto, fs, net, path, { spawn } (+3 more)

### Community 3 - "Patch Agent CI Workflow"
Cohesion: 0.05
Nodes (39): description, required, description, required, description, required, concurrency, cancel-in-progress (+31 more)

### Community 4 - "Main CI Workflow"
Cohesion: 0.07
Nodes (36): jobs, package-windows, runtime-smoke, test, node-version, os, name, on (+28 more)

### Community 5 - "STT Streaming & WAV Utils"
Cohesion: 0.10
Nodes (13): buildVocabPrompt(), looksLikeHallucination(), createStreamingSTT(), DeepgramStreamingSTT, OpenAIRealtimeSTT, pcmToWav(), assert, test (+5 more)

### Community 6 - "Electron Main Process Shell"
Cohesion: 0.09
Nodes (28): ALLOWED_EXTERNAL_PROTOCOLS, { app, BrowserWindow, ipcMain, globalShortcut, screen, session, desktopCapturer, shell, dialog }, audioLevels, captureTransition, createWindow(), launchApp(), noteAudioLevel(), os (+20 more)

### Community 7 - "Meeting Store & Whisper Catalog"
Cohesion: 0.09
Nodes (19): createMeetingStore(), save(), crypto, fs, loadMeetingsFile(), saveMeetingsFile(), buildArtifact(), getFamily() (+11 more)

### Community 8 - "AppLink Paths & Consent Helpers"
Cohesion: 0.15
Nodes (21): fs, path, SCOPES, strengthOf(), VERIFICATION_STRENGTH, consentDirectory(), os, path (+13 more)

### Community 9 - "Renderer Chat & Transcript UI"
Cohesion: 0.10
Nodes (13): addUserBubble(), appendTranscriptHistoryTurn(), armBusyFailsafe(), clearMessages(), clearTranscriptInterim(), clearTranscriptSidebar(), onAnswerActivity(), renderOnboard() (+5 more)

### Community 10 - "Whisper Runtime Downloader"
Cohesion: 0.12
Nodes (21): assertSafeManagedDirectory(), copyRuntimeDependencies(), crypto, DEFAULT_CACHE_ROOT, downloadArtifact(), extractTarWithMaterializedLinks(), extractZip, findFile() (+13 more)

### Community 11 - "Whisper Runtime Locator & IPC"
Cohesion: 0.15
Nodes (19): getWhisperOverview(), getWhisperRuntime(), hasCurrentRuntime(), prepareWhisperRuntime(), fs, _locateCpuRuntime(), _locateCudaRuntime(), locateWhisperRuntime() (+11 more)

### Community 12 - "Release CI Workflow"
Cohesion: 0.09
Nodes (21): GH_TOKEN, GITHUB_TOKEN, jobs, release, name, on, push, permissions (+13 more)

### Community 13 - "AppLink Host Integration"
Cohesion: 0.13
Nodes (16): { app, dialog, ipcMain }, appLinkConsentState(), askInWindow(), requestConsent(), revokeAppLinkCaller(), startAppLink(), consentCopy(), describeState() (+8 more)

### Community 14 - "Persistent File Settings Store"
Cohesion: 0.15
Nodes (20): createFileStore(), chmodQuiet(), load(), mainPath(), persist(), readJson(), fs, path (+12 more)

### Community 15 - "AppLink Wire Protocol"
Cohesion: 0.18
Nodes (12): { EventEmitter }, net, encodeFrame(), ERROR_CODES, errorResponse(), FrameDecoder, isRequest(), successResponse() (+4 more)

### Community 16 - "Overlay UI Screenshot Concepts"
Cohesion: 0.13
Nodes (19): AI Response Display (DCF Valuation Example), Overlay App Emblem Control, Assist Quick Action, Command+Enter Assist Shortcut Hint, Floating Top Control Pill, Follow-up Questions Quick Action, Hide Overlay Toggle, Main Translucent Overlay Panel (+11 more)

### Community 17 - "Onboarding Tutorial Screenshot"
Cohesion: 0.13
Nodes (18): AI Response View (Sample DCF Answer), Assist Quick Action, Follow-up Questions Quick Action, Hide Overlay Control, cue Welcome Tutorial Screenshot, Ask Input Bar, Main Floating Overlay Panel, Screen Vision and Meeting Audio Context (+10 more)

### Community 18 - "OpenAI-Compatible Provider Config"
Cohesion: 0.15
Nodes (8): createCompatibleClientOptions(), normalizeBaseUrl(), SUPPORTED_BASE_URL_PROTOCOLS, assert, Module, test, assert, test

### Community 19 - "Zoom Settings Screenshot"
Cohesion: 0.15
Nodes (15): Advanced share screen Panel, Screen share frames-per-second limit Toggle (Off), Use hardware acceleration for Panel, Advanced capture without window filtering, Advanced capture with window filtering (Selected), Auto (Screen Capture Mode Option), Previous operating systems (Screen Capture Mode Option), Capture with window filtering (+7 more)

### Community 20 - "Prompt Builder & Profile Context"
Cohesion: 0.17
Nodes (8): appendAiRules(), appendResumeContext(), applyRules(), MODES, assert, test, assert, test

### Community 21 - "AppLink Event Ring Buffer"
Cohesion: 0.17
Nodes (6): EventRing, LEVEL_RANK, LEVELS, normalizeLevel(), redact(), SECRET_PATTERNS

### Community 22 - "Preload Bridge & Shortcuts"
Cohesion: 0.21
Nodes (12): { contextBridge, ipcRenderer }, acceleratorLabel(), ACTIONS, DEFAULTS, findConflicts(), isValid(), KEY_SYMBOLS, MOD_LABELS (+4 more)

### Community 25 - "Static Verification Script"
Cohesion: 0.13
Nodes (14): clearBtnHandlerPos, clearDefPos, defPos, finalHandlerPos, fs, handlerPos, llmStartBlock, llmStartIdx (+6 more)

### Community 26 - "Interview Context Builder"
Cohesion: 0.29
Nodes (12): buildInterviewContext(), buildJDBlock(), buildResumeBlock(), buildResumeContext(), CATEGORY_PATTERNS, clip(), detectCategory(), parseResume() (+4 more)

### Community 27 - "AppLink Server Runtime"
Cohesion: 0.21
Nodes (4): removeInstanceFile(), AppLinkServer, rpcError(), timingSafeEqualString()

### Community 28 - "Executable Icon Patcher"
Cohesion: 0.15
Nodes (12): edgeSources, fs, ourBuf, ourExe, ourExeObj, ourRes, path, ResEdit (+4 more)

### Community 29 - "Build & Windows Support Tests"
Cohesion: 0.21
Nodes (6): assert, test, assert, test, assert, test

### Community 30 - "Main Process STT Orchestration"
Cohesion: 0.33
Nodes (12): handleSttError(), initStreamingSTT(), isSttDisabled(), publishTranscript(), pushTranscript(), send(), setCapturing(), startCloudBatch() (+4 more)

### Community 31 - "Package NPM Scripts"
Cohesion: 0.17
Nodes (12): scripts, dist:win, lint, pack, pack:win, postinstall, prepare:whisper, prepare:whisper:cuda11 (+4 more)

### Community 32 - "Electron Binary Renamer"
Cohesion: 0.21
Nodes (10): resedit, candidates, distDir, extractEdgeIcons(), fs, patchExe(), path, pathTxt (+2 more)

### Community 33 - "Whisper Model Manager Tests"
Cohesion: 0.17
Nodes (7): assert, crypto, fs, os, path, { Readable }, test

### Community 34 - "Whisper Server Session Tests"
Cohesion: 0.17
Nodes (8): assert, { EventEmitter }, FakeChild, fs, os, { PassThrough }, path, test

### Community 35 - "Renderer STT Autofill & Toast"
Cohesion: 0.35
Nodes (12): autoFillInputFromSTT(), clearInputInterim(), hardClearSTTFill(), restoreLastQuestion(), saveToQuestionHistory(), send(), showToast(), softClearSTTFill() (+4 more)

### Community 36 - "Transcript Store & Regressions"
Cohesion: 0.22
Nodes (4): summarizeDroppedTurns(), TranscriptStore, assert, test

### Community 37 - "Architecture Docs & Conventions"
Cohesion: 0.22
Nodes (3): Repository Guidelines (AGENTS.md), Cue System Architecture Documentation (system.md), Persistent Settings Storage (electron-store)

### Community 38 - "Package Metadata"
Cohesion: 0.20
Nodes (9): author, description, engines, node, keywords, license, main, name (+1 more)

### Community 39 - "Runtime NPM Dependencies"
Cohesion: 0.20
Nodes (10): dependencies, @anthropic-ai/sdk@^0.32.1, lucide-static@^0.468.0, openai@^4.73.0, ws@^8.18.0, @anthropic-ai/sdk, lucide-static, openai (+2 more)

### Community 40 - "Build & Lint DevDependencies"
Cohesion: 0.20
Nodes (10): devDependencies, electron-builder@^26.15.3, eslint@^10.9.0, extract-zip@^2.0.1, resedit@^3.0.2, tar@^7.5.22, electron-builder, eslint (+2 more)

### Community 41 - "Product Overview & Security Docs"
Cohesion: 0.24
Nodes (10): Bring-Your-Own-Key AI Providers, Context-Aware Interview Coaching, cue Overview (README.md), Open-Source Inspirations (Cluely, Interview Coder, pickle-com/glass, sohzm/cheating-daddy), safeStorage (Windows DPAPI) Key Encryption, Two-Channel Audio Capture (You / Them), WDA_EXCLUDEFROMCAPTURE Screen-Share Exclusion, Zoom Advanced Capture With Window Filtering (+2 more)

### Community 42 - "Settings Store Encryption Tests"
Cohesion: 0.20
Nodes (6): assert, fs, Module, os, path, test

### Community 44 - "Zoom Capture Mode Screenshot"
Cohesion: 0.28
Nodes (8): Show Green Border Around Shared Content, Hardware Acceleration for Video Sharing, Use Mac System Picker Option, Additional Share Screen Options (FPS Limit, Single Window, TCP), Screen Capture Mode Dropdown, Zoom Settings Screen Capture Mode Screenshot, Zoom Share Screen Settings Panel, Advanced Capture with Window Filtering

### Community 45 - "Screen Capture & Timeout Guard"
Cohesion: 0.25
Nodes (7): runFeature(), electron@33.2.1, electron, giveUpTimer(), captureScreenshot(), { desktopCapturer, screen }, encodeScreenshot()

### Community 46 - "Gemini Model Config Tests"
Cohesion: 0.22
Nodes (6): assert, DEAD_MODEL_IDS, FILES_THAT_CALL_GEMINI, fs, path, test

### Community 47 - "App Icon Builder Script"
Cohesion: 0.22
Nodes (8): dest, entries, fs, ICONDIR, out, path, ResEdit, sources

### Community 48 - "CUDA GPU Detection"
Cohesion: 0.31
Nodes (7): _detect(), detectCudaGpu(), { execFileSync }, _findNvidiaSmi(), fs, path, _recommendCudaVersion()

### Community 49 - "Renderer Opacity & Settings Form"
Cohesion: 0.29
Nodes (8): applyOpacity(), clampOpacity(), fillAppLinkCallers(), fillSettings(), opacityToPercent(), persistOpacitySoon(), updateAiRulesCounter(), updateCustomProviderFields()

### Community 50 - "Audio Capture Architecture Docs"
Cohesion: 0.29
Nodes (5): AdaptiveVAD Energy-Based Voice Activity Detection, AudioRingBuffer (300ms Pre-Roll), Cloud Batch & Streaming STT Pipeline, STT Failure Cooldown (60s), UtteranceSegmenter & 25s Long-Speech Split

### Community 51 - "Whisper Runtime Verifier"
Cohesion: 0.29
Nodes (4): path, result, runtime, { spawnSync }

### Community 52 - "Pack Hook & Resume Entry"
Cohesion: 0.29
Nodes (4): Arch, path, fs, path

### Community 53 - "Renderer AI Streaming View"
Cohesion: 0.38
Nodes (7): appendToken(), clearThinking(), finalizeAi(), scrollAnswerToEnd(), scrollMessagesToEnd(), showThinking(), startAi()

### Community 54 - "Renderer Audio Test Controls"
Cohesion: 0.29
Nodes (6): closeSettings(), runAudioTest(), showStatus(), startMic(), startSystemAudio(), stopAudioTest()

### Community 55 - "Renderer Shortcut Recorder"
Cohesion: 0.43
Nodes (7): eventToAccelerator(), fillShortcuts(), normalizeKeyCode(), onRecordKey(), renderShortcutRows(), startRecording(), stopRecording()

### Community 56 - "Renderer Whisper Settings UI"
Cohesion: 0.33
Nodes (7): formatBytes(), getSelectedWhisperModel(), openSettings(), populateDeviceSelect(), refreshAudioDevices(), refreshWhisperModels(), renderWhisperModelState()

### Community 57 - "Resume & JD Document Parsing"
Cohesion: 0.33
Nodes (6): pickAndParseDocument(), mammoth@^1.8.0, pdf-parse@^1.1.1, mammoth, pdf-parse, parseDocumentFile()

### Community 58 - "Whisper & MiniMax Docs"
Cohesion: 0.33
Nodes (4): Local whisper.cpp Transcription, MiniMax Region Selection (Global / China), Tabbed Settings Dialog, Local whisper.cpp Settings Card

### Community 59 - "Overlay HTML Shell & CSP"
Cohesion: 0.33
Nodes (5): Action Row & Composer Panel, First-Run Onboarding Walkthrough (#onboard-scrim), Overlay Shell & Toolbar UI (index.html), Renderer Script Load Order, Conversation History Transcript Sidebar

### Community 60 - "Renderer Settings Save Flow"
Cohesion: 0.33
Nodes (6): collectShortcuts(), refreshActionHints(), saveSettings(), statusText(), updatePrepStatus(), updateSmartTooltip()

### Community 61 - "AppLink Protocol Docs"
Cohesion: 0.33
Nodes (5): AppLinkServer, Instance File Discovery & Liveness Protocol, Newline-Delimited JSON-RPC 2.0 Transport, @publik/app-link Overview (README.md), Vendored Provenance: @publik/app-link 0.1.0

### Community 62 - "ESLint Configuration"
Cohesion: 0.40
Nodes (4): CORRECTNESS_RULES, globals, globals@^17.11.0, globals

### Community 65 - "Renderer Sidebar Toggle"
Cohesion: 0.50
Nodes (5): hideSidebar(), placeSidebar(), showSidebar(), toggleHide(), toggleSidebar()

### Community 66 - "AppLink Instance Discovery"
Cohesion: 0.40
Nodes (3): findInstance(), isProcessAlive(), listInstances()

### Community 67 - "Gemini Batch Transcription"
Cohesion: 0.67
Nodes (3): @google/genai@^2.12.0, @google/genai, transcribeGemini()

## Ambiguous Edges - Review These
- `Floating Top Control Pill` → `Overlay App Emblem Control`  [AMBIGUOUS]
  docs/overlay.png · relation: conceptually_related_to
- `Context-Aware Prompt Input Box` → `Overflow More Options Button`  [AMBIGUOUS]
  docs/overlay.png · relation: conceptually_related_to
- `Main Floating Overlay Panel` → `User Prompt Bubble (What should I say?)`  [AMBIGUOUS]
  docs/tutorial.png · relation: references
- `Ask Input Bar` → `Smart Mode Pill`  [AMBIGUOUS]
  docs/tutorial.png · relation: references
- `Advanced share screen Panel` → `Partially Occluded Toggle (Mac system / desktop sharing)`  [AMBIGUOUS]
  docs/zoom-setting.png · relation: references
- `Advanced share screen Panel` → `Partially Occluded Toggle (shared screen option)`  [AMBIGUOUS]
  docs/zoom-setting.png · relation: references

## Knowledge Gaps
- **38 isolated node(s):** `Zoom Advanced Capture With Window Filtering`, `Open-Source Inspirations (Cluely, Interview Coder, pickle-com/glass, sohzm/cheating-daddy)`, `Action Row & Composer Panel`, `Conversation History Transcript Sidebar`, `MiniMax Region Selection (Global / China)` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 433 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `electron` connect `Screen Capture & Timeout Guard` to `Package Metadata`, `Electron Main Process Shell`, `AppLink Host Integration`, `Persistent File Settings Store`, `Preload Bridge & Shortcuts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `Zoom Advanced Capture With Window Filtering`, `Open-Source Inspirations (Cluely, Interview Coder, pickle-com/glass, sohzm/cheating-daddy)`, `Action Row & Composer Panel` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `LLM Streaming & Meeting Memory` be split into smaller, more focused modules?**
  _Cohesion score 0.05413469735720375 - nodes in this community are weakly interconnected._
- **Why does `LocalWhisperTranscriber` connect `Local Whisper Transcriber` to `Electron Main Process Shell`, `Main Process STT Orchestration`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `Cloud Batch Audio Pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.06717687074829932 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Floating Top Control Pill` and `Overlay App Emblem Control`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Context-Aware Prompt Input Box` and `Overflow More Options Button`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._