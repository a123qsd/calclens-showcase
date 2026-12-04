#!/usr/bin/env python3
"""Independent verifier for the published CalcLens v3.4.0 qualification tables.

Uses Python 3 standard library only (no CalcLens source or external binaries needed).
Run from anywhere:
    python3 validation/scripts/verify_qualification_tables.py
"""
from __future__ import annotations

import csv
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def read_csv(name: str) -> list[dict[str, str]]:
    with (DATA / name).open("r", encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def read_json(name: str) -> dict:
    with (DATA / name).open("r", encoding="utf-8") as handle:
        return json.load(handle)


def check_scientific_qualification() -> dict[str, object]:
    cases = read_csv("scientific-cases.csv")
    summary = read_json("scientific-summary.json")
    metrics = read_csv("scientific-metrics.csv")

    non_repeat = [r for r in cases if r["stage"] != "repeat"]
    repeats = [r for r in cases if r["stage"] == "repeat"]
    numerical = [r for r in non_repeat if r["family"] != "qtaim"]
    parser_fixture = [r for r in non_repeat if r["family"] == "qtaim"]

    num_pass = sum(1 for r in numerical if r["evidence"] == "Scientifically validated")
    num_fail = [r["case_id"] for r in numerical if r["evidence"] != "Scientifically validated"]
    parser_pass = sum(1 for r in parser_fixture if r["evidence"] == "Fixture validated")

    assert len(cases) == 336, f"Expected 336 rows, got {len(cases)}"
    assert len(non_repeat) == 320, f"Expected 320 distinct inputs, got {len(non_repeat)}"
    assert len(repeats) == 16, f"Expected 16 repeats, got {len(repeats)}"
    assert len(numerical) == 300 and num_pass == 299, f"Expected 299/300, got {num_pass}/{len(numerical)}"
    assert num_fail == ["elf-18"], f"Expected single failure ['elf-18'], got {num_fail}"
    assert len(parser_fixture) == 20 and parser_pass == 20, f"Expected 20/20 parser checks, got {parser_pass}/{len(parser_fixture)}"

    total_obs = sum(int(r["n"]) for r in metrics)
    total_obs_pass = sum(int(r["pass_count"]) for r in metrics)
    assert total_obs == 729 and total_obs_pass == 728
    assert summary["cases"] == 336

    return {
        "distinct_inputs": len(non_repeat),
        "numerical_pass": f"{num_pass}/{len(numerical)}",
        "disclosed_failure": num_fail,
        "parser_fixture_pass": f"{parser_pass}/{len(parser_fixture)}",
        "repeat_runs": len(repeats),
        "metric_observations": f"{total_obs_pass}/{total_obs}",
    }


def check_quantum_qualification() -> dict[str, object]:
    rows = read_csv("quantum-results.csv")
    pno_rows = read_csv("pno-results.csv")

    exec_ok = sum(1 for r in rows if r["execution_success"] == "True")
    parse_ok = sum(1 for r in rows if r["parsing_success"] == "True")
    non_dlpno = [r for r in rows if "DLPNO" not in r["method"].upper()]
    dlpno = [r for r in rows if "DLPNO" in r["method"].upper()]

    non_dlpno_pass = sum(1 for r in non_dlpno if r["scientific_success"] == "True")
    dlpno_pass = sum(1 for r in dlpno if r["scientific_success"] == "True")
    dlpno_fails = [r["case_id"] for r in dlpno if r["scientific_success"] != "True"]

    assert len(rows) == 173 and exec_ok == 173 and parse_ok == 173
    assert len(non_dlpno) == 166 and non_dlpno_pass == 166
    assert len(dlpno) == 7 and dlpno_pass == 5
    assert sorted(dlpno_fails) == ["co2-dlpno-ccsdt", "formaldehyde-dlpno-ccsdt"]

    t1_rows = [r for r in pno_rows if r["setting"] == "tight-t1"]
    assert len(t1_rows) == 2 and all(r["gate"] == "pass" for r in t1_rows)

    return {
        "orca_normal_exits": f"{exec_ok}/{len(rows)}",
        "matched_theory_basis": f"{non_dlpno_pass}/{len(non_dlpno)}",
        "dlpno_initial": f"{dlpno_pass}/{len(dlpno)}",
        "dlpno_disclosed_t0_misses": sorted(dlpno_fails),
        "dlpno_tight_t1_recovery": f"{len(t1_rows)}/{len(t1_rows)} pass",
    }


def check_materials_and_phonons() -> dict[str, object]:
    qe_rows = read_csv("materials-cases.csv")
    lat_rows = read_csv("materials-lattice.csv")
    phonon_std = read_csv("silicon-dft-phonon-commensurate.csv")
    phonon_high = read_csv("silicon-dft-mpi-retry-commensurate.csv")
    elastic = read_csv("silicon-dft-elastic-constants.csv")

    qe_pass = sum(1 for r in qe_rows if r["evidence"] == "Scientifically validated")
    lat_pass = sum(1 for r in lat_rows if r["lattice_status"] == "Pass")
    std_diffs = [float(r["abs_diff_thz"]) for r in phonon_std if r["stage"] == "standard" and r["abs_diff_thz"]]
    high_diffs = [
        float(r["abs_mpi_high_fd_minus_high_dfpt_thz"])
        for r in phonon_high
        if r["abs_mpi_high_fd_minus_high_dfpt_thz"]
    ]

    assert len(qe_rows) == 72 and qe_pass == 72
    assert len(lat_rows) == 7 and lat_pass == 7
    assert len(std_diffs) == 48 and abs(max(std_diffs) - 0.011962) < 1e-4
    assert len(high_diffs) == 48 and max(high_diffs) < 0.005
    assert len(elastic) == 6

    return {
        "qe_verified_runs": f"{qe_pass}/{len(qe_rows)}",
        "crystal_lattices_pass": f"{lat_pass}/{len(lat_rows)}",
        "si_phonon_48_std_max_diff_thz": round(max(std_diffs), 6),
        "si_phonon_48_high_mpi_max_diff_thz": round(max(high_diffs), 6),
    }


def check_mlip_and_transport() -> dict[str, object]:
    native = read_csv("mlip-native-heldout-parity.csv")
    mace = read_csv("mlip-mace-heldout-parity.csv")
    transport = read_csv("boltztrap2-transport-matched.csv")
    npt = read_csv("npt-18bar-stats.csv")
    engines = read_csv("engine-matrix.csv")

    id_rows = [r for r in native if r["split"] == "test"]
    ood_rows = [r for r in native if r["split"] != "test"]
    ood_rms_sq = [float(r["force_component_rmse_ev_per_a"]) ** 2 for r in ood_rows]
    # Note: pooled OOD force RMSE across the 10 compressed Ar frames
    ood_force_rmse = math.sqrt(sum(ood_rms_sq) / len(ood_rms_sq))

    assert len(id_rows) == 14 and len(ood_rows) == 10
    assert len(mace) == 24
    assert abs(ood_force_rmse - 0.5065) < 0.015, f"Unexpected OOD RMSE {ood_force_rmse}"

    anchors = [r for r in transport if r["qualified_anchor"] == "True"]
    anchors_pass = sum(1 for r in anchors if r["matched_primary_pass"] == "True")
    assert len(anchors) == 24 and anchors_pass == 11
    assert len(npt) == 40
    assert len(engines) == 12

    return {
        "mlip_in_distribution_frames": len(id_rows),
        "mlip_ood_frames": len(ood_rows),
        "mlip_native_ood_force_rmse_ev_per_a": round(ood_force_rmse, 4),
        "boltztrap2_qualified_anchors_pass": f"{anchors_pass}/{len(anchors)}",
        "npt_18bar_runs": len(npt),
        "engine_matrix_entries": len(engines),
    }


def main() -> int:
    report = {
        "track_01_scientific": check_scientific_qualification(),
        "track_05_quantum": check_quantum_qualification(),
        "track_07_materials_phonons": check_materials_and_phonons(),
        "track_04_06_09_mlip_transport_engines": check_mlip_and_transport(),
    }
    print(json.dumps(report, indent=2))
    print("\nALL PUBLISHED QUALIFICATION CHECKS PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
