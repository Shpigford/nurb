use super::*;
use std::sync::OnceLock;

#[derive(Deserialize)]
pub(super) struct Catalog {
    pub current: String,
    pub sets: BTreeMap<String, Set>,
    budgets: Vec<Budget>,
}

#[derive(Deserialize)]
struct Budget {
    minutes: u64,
    turns: usize,
}

#[derive(Deserialize)]
pub(super) struct Set {
    pub parts: BTreeMap<String, String>,
    #[serde(default)]
    pub incremental: bool,
}

pub(super) fn get() -> &'static Catalog {
    static CATALOG: OnceLock<Catalog> = OnceLock::new();
    CATALOG.get_or_init(|| {
        serde_json::from_str(include_str!("../../../benchmarks/parts/catalog.json"))
            .expect("checked benchmark catalog")
    })
}

pub(super) fn cases() -> Vec<Case> {
    [
        CASES,
        include_str!("../../../benchmarks/parts/advanced.json"),
    ]
    .into_iter()
    .flat_map(|s| serde_json::from_str::<Vec<Case>>(s).expect("checked challenges"))
    .collect()
}

pub(super) fn limit(minutes: u64) -> Result<usize, String> {
    get()
        .budgets
        .iter()
        .find(|b| b.minutes == minutes)
        .map(|b| b.turns)
        .ok_or_else(|| "Choose a benchmark duration.".into())
}

pub(super) fn select(
    cases: Vec<Case>,
    ids: Vec<String>,
    minutes: u64,
) -> Result<Vec<Case>, String> {
    if ids.len() != limit(minutes)? {
        return Err("The leaderboard sent the wrong number of parts. Try again.".into());
    }
    let mut available: BTreeMap<_, _> = cases.into_iter().map(|c| (c.id.clone(), c)).collect();
    ids.iter()
        .map(|id| {
            available.remove(id).ok_or_else(|| {
                "The leaderboard sent an unknown or repeated part. Try again.".into()
            })
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn assignments_must_match_the_budget_and_only_use_unique_local_parts() {
        let all = cases();
        assert_eq!(all.len(), 18);
        let ids: Vec<_> = all.iter().map(|c| c.id.clone()).collect();
        assert!(select(cases(), ids[..3].to_vec(), 5).is_ok());
        assert!(select(cases(), ids[..2].to_vec(), 5).is_err());
        assert!(select(cases(), ids.clone(), 30).is_ok());
        assert!(select(cases(), ids.clone(), 15).is_err());
        assert!(select(cases(), ids[..4].to_vec(), 5).is_err());
        assert!(select(cases(), vec![ids[0].clone(); 3], 5).is_err());
        assert!(select(
            cases(),
            vec!["unknown".into(), "plate".into(), "tray".into()],
            5
        )
        .is_err());
        assert!(select(cases(), vec![], 5).is_err());
        assert!(limit(0).is_err());
        assert!(limit(31).is_err());
    }
}
