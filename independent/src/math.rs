//! Use a cumulative curve so a round trip recovers at most the original SOL.
//! Quantities are six-decimal raw units. Cost is measured in lamports.
pub const SUPPLY: u64 = 1_000_000_000_000_000;
pub const SALE: u64 = 793_100_000_000_000;
pub const TARGET: u64 = 85_000_000_000;
pub const MAX_BPS: u16 = 200;

pub fn reserve(sold: u64) -> Option<u64> {
    if sold > SALE {
        return None;
    }
    let s = u128::from(sold);
    // Virtual SOL starts at 30 SOL. Exactly 85 more SOL buys all SALE units.
    let numerator = 30_000_000_000u128 * 85 * s;
    let denominator = 115 * u128::from(SALE) - 85 * s;
    u64::try_from(numerator.div_ceil(denominator)).ok()
}

#[derive(Debug, PartialEq)]
pub struct Quote {
    pub sold: u64,
    pub reserve: u64,
    pub fee: u64,
    pub user_lamports: u64,
}

pub fn quote(sold: u64, buy: bool, units: u64, bps: u16) -> Option<Quote> {
    if units == 0 || bps > MAX_BPS {
        return None;
    }
    let start = reserve(sold)?;
    let end = if buy {
        sold.checked_add(units)?
    } else {
        sold.checked_sub(units)?
    };
    let balance = reserve(end)?;
    let delta = balance.abs_diff(start);
    let fee = delta.checked_mul(u64::from(bps))?.div_ceil(10_000);
    if delta == 0 {
        return None;
    }
    let user_lamports = if buy {
        delta.checked_add(fee)?
    } else {
        delta.checked_sub(fee)?
    };
    if user_lamports == 0 {
        return None;
    }
    Some(Quote {
        sold: end,
        reserve: balance,
        fee,
        user_lamports,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn boundaries() {
        assert_eq!(reserve(0), Some(0));
        assert_eq!(reserve(SALE), Some(TARGET));
        assert!(quote(0, true, SALE + 1, 0).is_none());
        assert!(quote(0, false, 1, 100).is_none());
        assert!(quote(0, true, u64::MAX, 100).is_none());
        assert!(quote(1, true, u64::MAX, 100).is_none());
        assert!(quote(0, true, SALE, 201).is_none());
        assert!(quote(0, true, 0, 0).is_none());
        assert_eq!(
            quote(0, true, SALE, 100).unwrap().user_lamports,
            85_850_000_000
        );
    }
    #[test]
    fn cumulative_cost_and_no_round_trip_profit() {
        let mut state = 0;
        let mut sum = 0;
        for i in 1..=10_000 {
            let next = SALE / 10_000 * i;
            let b = quote(state, true, next - state, 100).unwrap();
            let s = quote(next, false, next - state, 100).unwrap();
            assert_eq!(s.sold, state);
            assert_eq!(b.user_lamports - s.user_lamports, b.fee + s.fee);
            sum += b.user_lamports - b.fee;
            assert_eq!(sum, b.reserve);
            state = next;
        }
        assert_eq!(sum, TARGET);
    }
}
