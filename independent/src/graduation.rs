use super::*;
use anchor_lang::solana_program::{
    instruction::{AccountMeta, Instruction},
    program::invoke_signed,
};
use anchor_spl::{
    associated_token::{get_associated_token_address, AssociatedToken},
    token::{Burn, SyncNative},
};

pub const AMM: Pubkey = pubkey!("675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8");
pub const CFG: Pubkey = pubkey!("9DCxsMizn3H1hprZ7xWe6LDzeUeZBksYFpBWBtSf1PQX");
pub const DEST: Pubkey = pubkey!("7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5");
pub const WSOL: Pubkey = pubkey!("So11111111111111111111111111111111111111112");

fn associated(market: &Pubkey, seed: &[u8]) -> Pubkey {
    Pubkey::find_program_address(&[AMM.as_ref(), market.as_ref(), seed], &AMM).0
}

#[derive(Accounts)]
pub struct Graduate<'info> {
    #[account(mut)]
    pub sponsor: Signer<'info>,
    #[account(mut,seeds=[b"curve",mint.key().as_ref()],bump=curve.bump,has_one=mint)]
    pub curve: Box<Account<'info, Curve>>,
    #[account(mut,seeds=[b"cash",mint.key().as_ref()],bump=curve.cash_bump)]
    pub cash: SystemAccount<'info>,
    #[account(mut,seeds=[b"inventory",mint.key().as_ref()],bump,token::authority=cash,token::mint=mint)]
    pub inventory: Box<Account<'info, TokenAccount>>,
    #[account(mut,associated_token::mint=quote,associated_token::authority=cash)]
    pub wrapped: Box<Account<'info, TokenAccount>>,
    pub mint: Box<Account<'info, Mint>>,
    #[account(address=WSOL)]
    pub quote: Box<Account<'info, Mint>>,
    /// CHECK: pinned Raydium executable, never a caller-selected program.
    #[account(address=AMM,executable)]
    pub amm_program: UncheckedAccount<'info>,
    /// CHECK: Raydium uses this public address as a seed. All derived addresses are checked below.
    pub market: UncheckedAccount<'info>,
    /// CHECK: derived before CPI and checked for Raydium ownership afterwards.
    #[account(mut)]
    pub amm: UncheckedAccount<'info>,
    /// CHECK: verified against the Raydium authority PDA.
    pub authority: UncheckedAccount<'info>,
    /// CHECK: canonical Raydium LP mint.
    #[account(mut)]
    pub lp: UncheckedAccount<'info>,
    /// CHECK: canonical coin vault.
    #[account(mut)]
    pub coin_vault: UncheckedAccount<'info>,
    /// CHECK: canonical WSOL vault.
    #[account(mut)]
    pub quote_vault: UncheckedAccount<'info>,
    /// CHECK: canonical target orders PDA.
    #[account(mut)]
    pub target_orders: UncheckedAccount<'info>,
    /// CHECK: Raydium mainnet config.
    #[account(address=CFG)]
    pub config: UncheckedAccount<'info>,
    /// CHECK: pinned mainnet pool creation fee account.
    #[account(mut,address=DEST)]
    pub destination: UncheckedAccount<'info>,
    /// CHECK: canonical LP ATA created by Raydium. All received LP is burned.
    #[account(mut)]
    pub lp_tokens: UncheckedAccount<'info>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

pub fn migrate(ctx: Context<Graduate>, budget: u64) -> Result<()> {
    let a = ctx.accounts;
    let curve = &mut a.curve;
    require!(
        curve.stage == 1 && curve.sold == SALE && curve.reserve == TARGET,
        Failure::Stage
    );
    require!(budget <= 500_000_000 && budget > 0, Failure::Migration);
    let market = a.market.key();
    let (authority, nonce) = Pubkey::find_program_address(&[b"amm authority"], &AMM);
    for (provided, expected) in [
        (a.amm.key(), associated(&market, b"amm_associated_seed")),
        (a.authority.key(), authority),
        (a.lp.key(), associated(&market, b"lp_mint_associated_seed")),
        (
            a.coin_vault.key(),
            associated(&market, b"coin_vault_associated_seed"),
        ),
        (
            a.quote_vault.key(),
            associated(&market, b"pc_vault_associated_seed"),
        ),
        (
            a.target_orders.key(),
            associated(&market, b"target_associated_seed"),
        ),
        (
            a.lp_tokens.key(),
            get_associated_token_address(&a.cash.key(), &a.lp.key()),
        ),
    ] {
        require_keys_eq!(provided, expected, Failure::Migration);
    }
    require!(
        a.amm.data_is_empty() && a.lp.data_is_empty(),
        Failure::Migration
    );

    let seeds: &[&[u8]] = &[b"cash", curve.mint.as_ref(), &[curve.cash_bump]];
    let cash = a.cash.to_account_info();
    let sponsor = a.sponsor.to_account_info();
    let sys = a.system_program.to_account_info();
    let before = cash.lamports();
    curve.check_cash(before)?;
    let floor = before.checked_sub(TARGET).ok_or(Failure::Backing)?;
    transfer_sol(&sponsor, &cash, &sys, budget, &[])?;
    let coin_before = a.inventory.amount;
    let wrapped_before = a.wrapped.amount;
    transfer_sol(&cash, &a.wrapped.to_account_info(), &sys, TARGET, &[seeds])?;
    token::sync_native(CpiContext::new(
        a.token_program.to_account_info(),
        SyncNative {
            account: a.wrapped.to_account_info(),
        },
    ))?;

    // Raydium Initialize2, 19-account post-OpenBook layout. Tag, nonce, open time, WSOL, token.
    let mut data = vec![1, nonce];
    data.extend_from_slice(&0u64.to_le_bytes());
    data.extend_from_slice(&TARGET.to_le_bytes());
    data.extend_from_slice(&(SUPPLY - SALE).to_le_bytes());
    let mut infos = vec![
        a.token_program.to_account_info(),
        a.associated_token_program.to_account_info(),
        sys.clone(),
        a.rent.to_account_info(),
        a.amm.to_account_info(),
        a.authority.to_account_info(),
        a.lp.to_account_info(),
        a.mint.to_account_info(),
        a.quote.to_account_info(),
        a.coin_vault.to_account_info(),
        a.quote_vault.to_account_info(),
        a.target_orders.to_account_info(),
        a.config.to_account_info(),
        a.destination.to_account_info(),
        a.market.to_account_info(),
        cash.clone(),
        a.inventory.to_account_info(),
        a.wrapped.to_account_info(),
        a.lp_tokens.to_account_info(),
    ];
    let accounts = infos
        .iter()
        .enumerate()
        .map(|(i, key)| {
            if matches!(i, 4 | 6 | 9 | 10 | 11 | 13 | 15 | 16 | 17 | 18) {
                AccountMeta::new(key.key(), i == 15)
            } else {
                AccountMeta::new_readonly(key.key(), false)
            }
        })
        .collect();
    infos.push(a.amm_program.to_account_info());
    invoke_signed(
        &Instruction {
            program_id: AMM,
            accounts,
            data,
        },
        &infos,
        &[seeds],
    )?;

    a.inventory.reload()?;
    a.wrapped.reload()?;
    require!(
        a.amm.owner == &AMM
            && a.amm.data_len() == 752
            && coin_before.checked_sub(a.inventory.amount) == Some(SUPPLY - SALE)
            && a.wrapped.amount >= wrapped_before,
        Failure::Migration
    );
    let lp = TokenAccount::try_deserialize(&mut &a.lp_tokens.try_borrow_data()?[..])?;
    require!(
        lp.amount > 0 && lp.mint == a.lp.key() && lp.owner == cash.key(),
        Failure::Migration
    );
    token::burn(
        CpiContext::new_with_signer(
            a.token_program.to_account_info(),
            Burn {
                mint: a.lp.to_account_info(),
                from: a.lp_tokens.to_account_info(),
                authority: cash.clone(),
            },
            &[seeds],
        ),
        lp.amount,
    )?;

    let refund = cash.lamports().checked_sub(floor).ok_or(Failure::Backing)?;
    let cost = budget.checked_sub(refund).ok_or(Failure::Backing)?;
    transfer_sol(&cash, &sponsor, &sys, refund, &[seeds])?;
    curve.stage = 2;
    curve.market = market;
    curve.amm = a.amm.key();
    curve.reserve = 0;
    curve.check_cash(cash.lamports())?;
    emit!(Graduated {
        mint: curve.mint,
        amm: curve.amm,
        lp_burned: lp.amount,
        cost
    });
    Ok(())
}
