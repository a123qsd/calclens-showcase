# CalcLens Showcase

CalcLens is a desktop workbench for inspecting crystals, editing molecular structures, preparing calculation inputs and reviewing calculation outputs alongside their source data.

> **Closed Beta Notice:** Public CalcLens binary downloads are currently closed. CalcLens now operates as an **invite-only Closed Beta**. Approved participants receive a personal activation code and a short-lived private download link for either the **Standard (Public)** or **Research** build, with offline signed license support after activation. The application development repository remains private.

[한국어 쇼케이스](https://a123qsd.github.io/calclens-showcase/) · [English Showcase](https://a123qsd.github.io/calclens-showcase/en.html) · [Closed Beta](https://a123qsd.github.io/calclens-showcase/en.html#closed-beta) · [Features & Guide](https://a123qsd.github.io/calclens-showcase/guide-en.html) · [Platform History](https://a123qsd.github.io/calclens-showcase/history-en.html) · [Licenses & Source Compliance](https://a123qsd.github.io/calclens-showcase/licenses-en.html)

---

## Showcase Highlights & Feature Scope

### macOS 1.3.0 Baseline (Apple Silicon · macOS 15+)
- **Resizable console & persistent sessions:** Drag the 7 px divider or use Maximize/Restore/Hide while retaining the existing console, structure camera and SSH session.
- **Explicit connection lobby:** Distinguishes a selected server, a checked login and an active shell. The remote terminal has no local-shell fallback, and `Tab` leaves it normally while disconnected.
- **Unified file-location selector:** Switches between the current project, a local folder and server files; `Fit atoms` and `Fit cell` display the active fitting target.
- **Gaussian result review & source excerpts:** Opens `.log`/`.out` via the explicit action or `Command+Shift+G`, preserving reported values and missing-data states alongside expandable numbered source excerpts.
- **Native Cocoa captures:** The bilingual site uses unchanged native Cocoa captures of the final 1.3.0 validation source: a Korean atom-fit workspace, an English whole-cell workspace and an explicitly labeled Korean Gaussian parser fixture with its selected-job source excerpt.
- **Default local engines:** RDKit (UFF / MMFF94s), GFN2-xTB and PySCF DFT for finite small molecules on CPU. Local periodic DFT and GPU DFT are outside the supported scope.

### Earlier macOS Milestones & Verification Summaries
- **1.2.3 (Viewport & direct manipulation):** Atom-centered default fit and rotation pivot; preserves the last camera pose on focus/mode/window-size changes and restores the starting pose on `Esc`; updates transparent atom labels, overlap priorities, fixed-size orientation marker, periodic-image identity and cancelled edit previews; limits double-click bond-order edits to Draw and Bond modes.
  - *Validation summary:* Source validation passed 648 tests with 1 skip before the last preview adjustment, then 124 impacted passes, 52 input-replay harness passes and 150 automated native Cocoa passes (overlapping sets, not added together). Fixed atom-fit-center drift in asymmetric and translated scenes fell from about 228 px and 204 px to 0 px. Saved-state notifications and status refreshes each fell from 72 to 3 over three full-window camera gestures; recovery saves stayed at 3. Input-to-VTK-render latency results were mixed (no overall FPS improvement claimed). Physical mouse/trackpad input, mixed-scaling display transfers, long-term memory stability and final display latency were not measured. See [screenshots and scope](https://a123qsd.github.io/calclens-showcase/guide-en.html#viewport-1-2-3).
- **1.2.2:** Opens atomic geometry from FCHK and Cube directly in the 3D editor or from the analysis view (excluding FCHK wavefunction/orbital data and Cube volume data from editor documents); hides working-plane rectangle and auxiliary origin axes when drawing periodic structures; follows app and macOS reduce-motion settings.
- **1.2.1 & 1.2.0:** Reorganized single-window workbench with compact toolbars, wide structure viewer, selection-focused inspector, bottom Problems tab and integrated local/server file browsing.
- **1.1.4 – 1.0.0:** MOL/SDF atom metadata and periodic editing fixes, full retained remote-log prefix verification, shared persistent terminal/jobs/logs across 3D and Server views, and standalone server-result review.
- **0.17.1 – 0.15.0:** Transparent drag-selection border (68 focused source tests, 68 compiled-package tests, 5 native Mac checks); advanced Gaussian input preparation and result review (HOMO/LUMO & density, relaxed PES scans, PBC `Tv` vectors, TS + Freq, IRC, SCF stability, TD-DFT, NMR shielding; 0.17.0 verified with 207 compiled-package tests, 26 native app scenarios, 2,743 distinct source passes / 5 skips); 13 structure import formats and external input bundles for ORCA, Q-Chem, NWChem DFT, Psi4 and xTB; ECP/basis checks; task-aware **Auto recommend** and per-atom UFF/MMFF preflight ([0.15.0 screenshot](assets/auto-recommend-0.15.0.png)).

### Windows 0.17.1 Historical Baseline (Windows 10 / 11 · x64)
- Synchronizes cumulative editing, 13-format interchange and Gaussian workflows from the Mac 0.17.1 source baseline, plus Windows-specific drag-selection redraw, per-engine force-field typing diagnosis (including `Xe6+4`), runtime error preservation and job-state serialization fixes.
- **Default local engines:** RDKit UFF and MMFF94s. Local PySCF and GFN2-xTB (`tblite`) are not included in the default Windows environment.
- **Validation summary:** Built and tested locally on physical Windows 11 with NVIDIA RTX 5060 Ti. Complete local source suite: 2,555 passes and 233 skips; compiled-package tests: 946 passes and 221 skips. Live laboratory Gaussian/SSH server calculations and a separate Windows 10 machine were not verified.

> **Scope note:** Gaussian and other external programs require separate licenses and installations. Saving an input or job folder does not run or submit a calculation. Live laboratory Gaussian/SSH calculations require separate validation. Energies must be compared within compatible categories and conditions; optimizer convergence does not establish a global minimum.

---

## Preserved Licenses, Third-Party Notices & Historical LGPL Corresponding Sources

All historical CalcLens license texts, third-party notices, technical review records and LGPL corresponding source archives remain preserved and publicly accessible:

- **CalcLens License Texts:**
  - [CalcLens-LICENSE-v2.txt](CalcLens-LICENSE-v2.txt) (covering versions 0.13.1 – 1.3.0)
  - [LICENSE-v1-legacy.txt](LICENSE-v1-legacy.txt) (preserved version 1.0 terms)
  - [CalcLens-LICENSE.txt](CalcLens-LICENSE.txt) (existing version 1.0 address)
- **Third-Party & Qt Materials Review (2026-11-08):**
  - The 2026-11-08 Qt materials review checked the published source, build files, license texts and replacement rights for the Windows 0.11.0 reference package, with no additional required omission identified in that scope. Its tested Korean and English workflows did not load the nine target Qt DLLs and plugins.
  - [Review and scope (`component-review.md`)](component-review.md) · [Test results and source concordance (`qt-review-2026-11-08.json`)](qt-review-2026-11-08.json)
- **Historical Third-Party Source & Notice Archives (`component-sources-0.11.0`):**
  - [0.11.0 third-party source materials ZIP](https://github.com/a123qsd/calclens-showcase/releases/download/component-sources-0.11.0/CalcLens-0.11.0-third-party-source-materials.zip) · [Notices only ZIP](https://github.com/a123qsd/calclens-showcase/releases/download/component-sources-0.11.0/CalcLens-0.11.0-third-party-notices.zip) · [Original preparation-time notice](https://github.com/a123qsd/calclens-showcase/releases/download/component-sources-0.11.0/SOURCE-ARCHIVE-NOTICE.txt) · [Source manifest](https://github.com/a123qsd/calclens-showcase/releases/download/component-sources-0.11.0/SOURCE-MANIFEST.json) · [Release and SHA-256](https://github.com/a123qsd/calclens-showcase/releases/tag/component-sources-0.11.0)
  - [0.11.1 Windows Paramiko 5.1.0 source & notices ZIP](https://github.com/a123qsd/calclens-showcase/releases/download/component-sources-0.11.0/CalcLens-0.11.1-Paramiko-5.1.0-source.zip) · [Supplemental SHA-256](https://github.com/a123qsd/calclens-showcase/releases/download/component-sources-0.11.0/SUPPLEMENTAL-SHA256SUMS.txt)
- **Historical Mac Qt Cocoa Plugin Corresponding Source Archives (LGPLv3):**
  - [1.3.0](https://github.com/a123qsd/calclens-showcase/releases/download/v1.3.0/CalcLens-1.3.0-Qt-Cocoa-source.zip) · [1.2.3](https://github.com/a123qsd/calclens-showcase/releases/download/v1.2.3/CalcLens-1.2.3-Qt-Cocoa-source.zip) · [1.2.2](https://github.com/a123qsd/calclens-showcase/releases/download/v1.2.2/CalcLens-1.2.2-Qt-Cocoa-source.zip) · [1.2.1](https://github.com/a123qsd/calclens-showcase/releases/download/v1.2.1/CalcLens-1.2.1-Qt-Cocoa-source.zip) · [1.2.0](https://github.com/a123qsd/calclens-showcase/releases/download/v1.2.0/CalcLens-1.2.0-Qt-Cocoa-source.zip) · [1.1.4](https://github.com/a123qsd/calclens-showcase/releases/download/v1.1.4/CalcLens-1.1.4-Qt-Cocoa-source.zip) · [1.1.3](https://github.com/a123qsd/calclens-showcase/releases/download/v1.1.3/CalcLens-1.1.3-Qt-Cocoa-source.zip) · [0.17.0 (also applies to 0.17.1 & 1.0.0)](https://github.com/a123qsd/calclens-showcase/releases/download/v0.17.0/CalcLens-0.17.0-Qt-Cocoa-source.zip) · [0.16.0](https://github.com/a123qsd/calclens-showcase/releases/download/v0.16.0/CalcLens-0.16.0-Qt-Cocoa-source.zip) · [0.15.1](https://github.com/a123qsd/calclens-showcase/releases/download/v0.15.1/CalcLens-0.15.1-Qt-Cocoa-source.zip) · [0.15.0](https://github.com/a123qsd/calclens-showcase/releases/download/v0.15.0/CalcLens-0.15.0-Qt-Cocoa-source.zip) · [0.14.0](https://github.com/a123qsd/calclens-showcase/releases/download/v0.14.0/CalcLens-0.14.0-Qt-Cocoa-source.zip) · [0.13.1](https://github.com/a123qsd/calclens-showcase/releases/download/v0.13.1/CalcLens-0.13.1-Qt-Cocoa-source.zip) · [0.13.0](https://github.com/a123qsd/calclens-showcase/releases/download/v0.13.0/CalcLens-0.13.0-Qt-Cocoa-source.zip) · [0.12.0](https://github.com/a123qsd/calclens-showcase/releases/download/v0.12.0/CalcLens-0.12.0-Qt-Cocoa-source.zip)

---

## Publishing Scope

The site publishes only the files listed in [PUBLIC-FILES.txt](PUBLIC-FILES.txt). The source archive generated by GitHub contains this showcase site, screenshots and compliance records only.
