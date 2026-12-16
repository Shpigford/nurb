// Maintainer calibration lives outside the distributed app and its assignment catalog.
use super::*;

pub(super) const SUITE: &str = "calibration-1";
const ROOT: &str = concat!(
    env!("CARGO_MANIFEST_DIR"),
    "/../benchmarks/parts/calibration"
);
const PILOT: &str = include_str!("../../../benchmarks/parts/calibration/cases.json");

pub(super) fn prepare(mut report: Report, id: &str) -> Result<Report, String> {
    if !PathBuf::from(ROOT).join("grade_pilot.py").is_file() {
        return Err("Run calibration from a source checkout with the candidate grader.".into());
    }
    let cases = serde_json::from_str::<Vec<Case>>(PILOT).expect("checked pilot challenges");
    let part = cases
        .into_iter()
        .find(|c| c.id == id)
        .ok_or("Unknown calibration challenge.")?;
    report.suite = SUITE.into();
    report.cases = vec![part];
    Ok(report)
}

pub(super) fn assembly(id: &str) -> bool {
    matches!(id, "lid" | "dovetail" | "hinge")
}

pub(super) fn starter(name: &str) -> &'static str {
    match name {
        "dock" => include_str!("../../../benchmarks/parts/calibration/dock.py"),
        "rack" => include_str!("../../../benchmarks/parts/calibration/rack.py"),
        _ => unreachable!(),
    }
}

pub(super) fn grader(launcher: &Launcher) -> std::process::Command {
    let mut cmd = launcher.module("grade_pilot");
    cmd.current_dir(ROOT);
    cmd
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pilot_is_disjoint_from_every_submittable_suite() {
        let sets = &catalog::get().sets;
        assert!(!sets.contains_key(SUITE));
        let cases: Vec<Case> = serde_json::from_str(PILOT).unwrap();
        assert_eq!(cases.len(), 10);
        let mut ids = std::collections::BTreeSet::new();
        for case in cases {
            assert!(ids.insert(case.id.clone()));
            assert!(!sets.values().any(|s| s.parts.contains_key(&case.id)));
            let report = prepare(fresh("test".into()), &case.id).unwrap();
            assert_eq!(report.cases.len(), 1);
            assert_eq!(report.suite, SUITE);
        }
        assert!(prepare(fresh("test".into()), "plate").is_err());
    }
}
