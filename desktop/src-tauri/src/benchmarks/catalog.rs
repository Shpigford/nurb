use super::*;
use std::sync::OnceLock;

#[derive(Deserialize)]
pub(super) struct Catalog {
    pub current: String,
    pub sets: BTreeMap<String, Set>,
    mix: Vec<Vec<String>>,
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

// Interleave difficulty groups, starting at a different part each time.
// Equal coverage keeps this order in the picker.
pub(super) fn mixed() -> Vec<Case> {
    let mut order = BTreeMap::new();
    for (group, ids) in get().mix.iter().enumerate() {
        let shift = Uuid::new_v4().as_u128() as usize % ids.len();
        for (i, id) in ids.iter().enumerate() {
            order.insert(id, ((i + shift) % ids.len(), group));
        }
    }
    let mut all = cases();
    all.sort_by_key(|c| order[&c.id]);
    all
}

pub(super) fn select(
    cases: Vec<Case>,
    ids: Vec<String>,
    minutes: u64,
) -> Result<Vec<Case>, String> {
    if ids.is_empty() || ids.len() > limit(minutes)? {
        return Err("Choose parts within the turn limit.".into());
    }
    let mut available: BTreeMap<_, _> = cases.into_iter().map(|c| (c.id.clone(), c)).collect();
    ids.iter()
        .map(|id| {
            available
                .remove(id)
                .ok_or_else(|| "Choose distinct benchmark parts.".into())
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn budgets_bound_unique_parts_and_mix_difficulties() {
        let all = mixed();
        assert_eq!(all.len(), 18);
        let ids: Vec<_> = all.iter().map(|c| c.id.clone()).collect();
        for (id, group) in ids.iter().zip(&get().mix) {
            assert!(group.contains(id));
        }
        assert!(select(cases(), ids.clone(), 30).is_ok());
        assert!(select(cases(), ids.clone(), 15).is_err());
        assert!(select(cases(), ids[..4].to_vec(), 5).is_err());
        assert!(select(cases(), vec![ids[0].clone(); 2], 5).is_err());
        assert!(select(cases(), vec!["unknown".into()], 5).is_err());
        assert!(select(cases(), vec![], 5).is_err());
        assert!(limit(0).is_err());
        assert!(limit(31).is_err());
    }
}
