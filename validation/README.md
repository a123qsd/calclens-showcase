# CalcLens v3.4.0 Public Validation Data, Standard Inputs & Reproduction Scripts

This directory publishes the sanitized raw CSV/JSON qualification tables, standard-system calculation input decks, and standalone Python 3 reproduction scripts behind the independent qualification numbers reported on the [CalcLens Showcase](https://a123qsd.github.io/calclens-showcase/validation.html).

> **Scope & Privacy Boundary:** This archive contains **public standard-system validation datasets, standard engine input files, and independent verification scripts only**. The CalcLens application source code, private holdout research sets, and third-party engine binaries (ORCA, Gaussian, VASP, Quantum ESPRESSO, CP2K, LAMMPS) are not redistributed here.

---

## Directory Layout

- `data/` — Raw CSV and JSON qualification outputs (2026-12-04 benchmark freeze):
  - `scientific-cases.csv` (336 rows = 320 distinct scientific inputs + 16 repeat checks: **299/300** numerical gates + **20/20** QTAIM/parser checks; disclosed failure `elf-18` at 25³ grid)
  - `scientific-summary.json`, `scientific-metrics.csv` (728/729 metric observations across 16 families)
  - `quantum-results.csv` (173 ORCA 6.1.1 normal exits: **166/166** matched-theory/basis ORCA vs. PySCF + **5/7** initial DLPNO-CCSD(T)) & `quantum-summary.json`
  - `pno-results.csv` (CO₂ & H₂CO DLPNO-CCSD(T) PNO/triples decomposition showing `TightPNO (T0)` misses and `TightPNO (T1)` **7/7** resolution)
  - `materials-cases.csv` (**72/72** Quantum ESPRESSO runs across 7 crystals) & `materials-lattice.csv` (**7/7** crystal lattice passes)
  - `silicon-dft-phonon-commensurate.csv` (48-mode standard Si DFPT vs. FD max diff **0.011962 THz**), `silicon-dft-mpi-retry-commensurate.csv` (high-stage max diff **0.004752 THz**), `silicon-dft-mpi-displacement-sensitivity.csv`, `silicon-dft-elastic-constants.csv`
  - `mlip-native-heldout-parity.csv` & `mlip-mace-heldout-parity.csv` (**14/14** in-distribution Ar test frames + **10** compressed OOD frames showing **0.5065 eV/Å** force RMSE) & `mace-validation-curve.csv`
  - `boltztrap2-transport-matched.csv` (Si BoltzTraP2 matched transport — openly preserving 11/24 pass and off-diagonal/band-edge limitations)
  - `npt-18bar-stats.csv` (40 Argon 18 bar NPT statistics rows — openly preserving non-equilibration finding)
  - `engine-matrix.csv` (12-engine execution & license scope register)
- `inputs/` — Standard-system input files ready for external engines:
  - `orca/` — Standard ORCA 6.1.1 `.inp` decks (`h2-hf.inp`, `water-hf.inp`, `water-ccsdt.inp`, `co2-ccsdt.inp`, `co2-dlpno-ccsdt.inp`, `co2-dlpno-tight-t1.inp`, `formaldehyde-ccsdt.inp`, `formaldehyde-dlpno-ccsdt.inp`, `formaldehyde-dlpno-tight-t1.inp`)
  - `qe/` — Quantum ESPRESSO `pw.x` decks (`silicon-standard-3.in`, `graphene-standard-3.in`, `mos2-standard-3.in`, `diamond-standard-3.in`; use [SSSP Efficiency v1.3.0](https://www.materialscloud.org/discover/sssp/table/efficiency) PBE UPF pseudopotentials in `./pseudo/`)
  - `cp2k/` — CP2K Quickstep `.inp` decks (`silicon-pilot-00.inp`, `graphene-pilot-00.inp`, `mos2-pilot-00.inp`)
  - `lammps/` — 37°-rotated triclinic Ar₂ pair (`data.lmp`, `in.lammps`, `conditions.json`)
  - `structures/` — Clean standard structure files (`mos2.cif`, `graphene.cif`, `bilayer_graphene.cif`, `hbn.cif`, `water.xyz`)
- `scripts/` — Standalone Python 3 reproduction scripts (no CalcLens source required):
  - `verify_qualification_tables.py` — Audits every published CSV/JSON table against all headline metrics on the website (Python 3 stdlib only, <1 s)
  - `reproduce_lammps_lj_rotation.py` — Independently verifies the 37°-rotated triclinic Ar pair Lennard-Jones energy (`-0.010128736 eV`) analytically and optionally via local `lmp`
  - `reproduce_pyscf_reference.py` — Independently runs canonical RHF / CCSD(T) (`def2-SVP`, `NoFrozenCore`) via optional `pyscf` on the published ORCA `.inp` geometries
  - `reproduce_streaming_extxyz.py` — Verifies O(1)-memory streaming extXYZ byte-offset indexing and random tail-frame reads (stdlib only)
- `SHA256SUMS.txt` — SHA-256 integrity manifest for every file in this directory.

---

## Quick Verification Commands

```bash
# 1. Verify file integrity (macOS / Linux)
(cd validation && shasum -a 256 -c SHA256SUMS.txt)   # or: sha256sum -c SHA256SUMS.txt

# 2. Audit all published qualification tables against reported pass rates & failure disclosures
python3 validation/scripts/verify_qualification_tables.py

# 3. Reproduce the 37°-rotated triclinic Ar pair analytic benchmark (add --run-lammps if `lmp` is installed)
python3 validation/scripts/reproduce_lammps_lj_rotation.py

# 4. Run independent PySCF reference checks (requires `pip install pyscf`; add --include-ccsdt for CCSD(T))
python3 validation/scripts/reproduce_pyscf_reference.py

# 5. Verify streaming extXYZ indexing & O(1) random frame reads (use --target-gb 10 for full 10 GB stress run)
python3 validation/scripts/reproduce_streaming_extxyz.py --target-mb 2
```
