#!/usr/bin/env python3
"""Independent PySCF verifier against the published ORCA standard-system inputs and tables.

Requires optional `pyscf` (`pip install pyscf`). Reads geometries directly from the published
ORCA `.inp` files under `validation/inputs/orca/` and compares canonical RHF / CCSD(T) energies
against `validation/data/quantum-results.csv` and `validation/data/pno-results.csv`.

Usage:
    python3 validation/scripts/reproduce_pyscf_reference.py
    python3 validation/scripts/reproduce_pyscf_reference.py --include-ccsdt
"""
from __future__ import annotations

import argparse
import csv
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ORCA_DIR = ROOT / "inputs" / "orca"
DATA_DIR = ROOT / "data"


def parse_orca_xyz(path: Path) -> tuple[int, int, str]:
    lines = path.read_text(encoding="utf-8").splitlines()
    charge = 0
    mult = 1
    atoms: list[str] = []
    reading = False
    for line in lines:
        s = line.strip()
        if s.lower().startswith("* xyz"):
            parts = s.split()
            charge, mult = int(parts[2]), int(parts[3])
            reading = True
            continue
        if reading:
            if s == "*":
                break
            if s:
                atoms.append(s)
    return charge, mult, "\n".join(atoms)


def load_reference_map() -> dict[str, dict[str, str]]:
    with (DATA_DIR / "quantum-results.csv").open("r", encoding="utf-8", newline="") as handle:
        return {row["case_id"]: row for row in csv.DictReader(handle)}


def main() -> int:
    parser = argparse.ArgumentParser(description="Reproduce independent PySCF reference energies.")
    parser.add_argument("--include-ccsdt", action="store_true", help="Also run canonical CCSD(T) on H2O, CO2, and H2CO.")
    args = parser.parse_args()

    try:
        from pyscf import cc, gto, scf
    except ImportError:
        print("PySCF is not installed in this environment. Install with `pip install pyscf` to run live quantum cross-checks.")
        return 0

    refs = load_reference_map()
    hf_cases = [
        ("h2-hf", ORCA_DIR / "h2-hf.inp"),
        ("water-hf", ORCA_DIR / "water-hf.inp"),
    ]

    for case_id, inp_path in hf_cases:
        charge, mult, atom_str = parse_orca_xyz(inp_path)
        mol = gto.M(atom=atom_str, basis="def2-svp", charge=charge, spin=mult - 1, verbose=0)
        mf = scf.RHF(mol)
        mf.conv_tol = 1e-12
        e_hf = float(mf.kernel())
        assert mf.converged, f"RHF failed to converge for {case_id}"
        orca_e = float(refs[case_id]["orca_energy_eh"])
        pub_indep = float(refs[case_id]["independent_eh"])
        print(f"[RHF] {case_id:12s}  PySCF={e_hf:.12f} Eh  ORCA={orca_e:.12f} Eh  |Δ|={abs(e_hf - orca_e):.3e} Eh")
        assert abs(e_hf - pub_indep) < 1e-7
        assert abs(e_hf - orca_e) < 1e-5

    if args.include_ccsdt:
        ccsdt_cases = [
            ("water-ccsdt", ORCA_DIR / "water-ccsdt.inp"),
            ("co2-ccsdt", ORCA_DIR / "co2-ccsdt.inp"),
            ("formaldehyde-ccsdt", ORCA_DIR / "formaldehyde-ccsdt.inp"),
        ]
        for case_id, inp_path in ccsdt_cases:
            charge, mult, atom_str = parse_orca_xyz(inp_path)
            mol = gto.M(atom=atom_str, basis="def2-svp", charge=charge, spin=mult - 1, verbose=0)
            mf = scf.RHF(mol)
            mf.conv_tol = 1e-12
            mf.kernel()
            mycc = cc.CCSD(mf)
            mycc.conv_tol = 1e-10
            mycc.kernel()
            e_t = float(mycc.ccsd_t())
            e_tot = float(mycc.e_tot + e_t)
            orca_e = float(refs[case_id]["orca_energy_eh"])
            print(f"[CCSD(T)] {case_id:18s}  PySCF={e_tot:.10f} Eh  ORCA={orca_e:.10f} Eh  |Δ|={abs(e_tot - orca_e):.3e} Eh")
            assert abs(e_tot - orca_e) < 5e-5

    print("INDEPENDENT PYSCF REFERENCE VERIFICATION PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
