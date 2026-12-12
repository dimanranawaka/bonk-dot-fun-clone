use anchor_lang::{prelude::*, system_program};
use anchor_spl::{
    metadata::{
        self,
        mpl_token_metadata::types::{Creator, DataV2},
        CreateMetadataAccountsV3, Metadata,
    },
    token::{
        self, spl_token::instruction::AuthorityType, Mint, MintTo, SetAuthority, Token,
        TokenAccount,
    },
};

mod graduation;
mod math;
use graduation::*;
use math::{MAX_BPS, SALE, SUPPLY, TARGET};

// Local verification ID only. A deployment uses an owner-controlled program public key.
#[cfg(not(feature = "mainnet"))]
declare_id!("2nMSesGxkMrD3oShKZ3v8uEDEqymM7q4xMdHBxp7oVMC");
#[cfg(feature = "mainnet")]
include!(concat!(env!("OUT_DIR"), "/mainnet_id.rs"));

#[program]
pub mod relay_curve {
    use super::*;

    pub fn launch(
        ctx: Context<Launch>,
        name: String,
        symbol: String,
        uri: String,
        fee_bps: u16,
    ) -> Result<()> {
        let a = ctx.accounts;
        require!(
            fee_bps <= MAX_BPS
                && !name.trim().is_empty()
                && name.len() <= 32
                && !symbol.is_empty()
                && symbol.len() <= 10
                && !symbol.chars().any(char::is_whitespace)
                && uri.len() <= 200
                && (uri.starts_with("https://") || uri.starts_with("ipfs://"))
                && !uri.chars().any(char::is_whitespace)
                && [&name, &symbol, &uri]
                    .iter()
                    .all(|s| !s.chars().any(char::is_control)),
            Failure::InvalidInput
        );
        let creator = a.creator.key();
        require!(
            creator != a.payer.key() && !a.creator.is_signer && !a.creator.is_writable,
            Failure::Role
        );
        recipient_ok(&a.creator)?;
        let curve = &mut a.curve;
        curve.mint = a.mint.key();
        curve.deployer = a.payer.key();
        curve.creator = creator;
        curve.beneficiary = creator;
        curve.fee_bps = fee_bps;
        curve.bump = ctx.bumps.curve;
        curve.cash_bump = ctx.bumps.cash;
        let seeds: &[&[u8]] = &[b"cash", curve.mint.as_ref(), &[curve.cash_bump]];
        let signers = &[seeds][..];
        let cash = a.cash.to_account_info();
        let payer = a.payer.to_account_info();
        let sys = a.system_program.to_account_info();
        let rent = Rent::get()?.minimum_balance(0);
        transfer_sol(
            &payer,
            &cash,
            &sys,
            rent.saturating_sub(cash.lamports()),
            &[],
        )?;
        token::mint_to(
            CpiContext::new_with_signer(
                a.token_program.to_account_info(),
                MintTo {
                    mint: a.mint.to_account_info(),
                    to: a.inventory.to_account_info(),
                    authority: cash.clone(),
                },
                signers,
            ),
            SUPPLY,
        )?;
        // B is declared but never falsely marked as a verified Metaplex signer.
        metadata::create_metadata_accounts_v3(
            CpiContext::new_with_signer(
                a.metadata_program.to_account_info(),
                CreateMetadataAccountsV3 {
                    metadata: a.metadata.to_account_info(),
                    mint: a.mint.to_account_info(),
                    mint_authority: cash.clone(),
                    payer,
                    update_authority: cash.clone(),
                    system_program: sys,
                    rent: a.rent.to_account_info(),
                },
                signers,
            ),
            DataV2 {
                name,
                symbol,
                uri,
                seller_fee_basis_points: 0,
                creators: Some(vec![Creator {
                    address: creator,
                    verified: false,
                    share: 100,
                }]),
                collection: None,
                uses: None,
            },
            false,
            true,
            None,
        )?;
        token::set_authority(
            CpiContext::new_with_signer(
                a.token_program.to_account_info(),
                SetAuthority {
                    current_authority: cash,
                    account_or_mint: a.mint.to_account_info(),
                },
                signers,
            ),
            AuthorityType::MintTokens,
            None,
        )?;
        emit!(Launched {
            mint: curve.mint,
            deployer: curve.deployer,
            creator,
            fee_bps
        });
        Ok(())
    }

    pub fn trade(ctx: Context<Trade>, buy: bool, units: u64, limit: u64) -> Result<()> {
        let a = ctx.accounts;
        let c = &mut a.curve;
        require!(c.stage == 0, Failure::Stage);
        let q = math::quote(c.sold, buy, units, c.fee_bps).ok_or(Failure::Quantity)?;
        require!(
            if buy {
                q.user_lamports <= limit
            } else {
                q.user_lamports >= limit && limit > 0
            },
            Failure::Slippage
        );
        let signer: &[&[u8]] = &[b"cash", c.mint.as_ref(), &[c.cash_bump]];
        let cash = a.cash.to_account_info();
        let user = a.trader.to_account_info();
        let sys = a.system_program.to_account_info();
        let token_program = a.token_program.to_account_info();
        if buy {
            transfer_sol(&user, &cash, &sys, q.user_lamports, &[])?;
            token::transfer(
                CpiContext::new_with_signer(
                    token_program,
                    token::Transfer {
                        from: a.inventory.to_account_info(),
                        to: a.user_tokens.to_account_info(),
                        authority: cash.clone(),
                    },
                    &[signer],
                ),
                units,
            )?;
        } else {
            token::transfer(
                CpiContext::new(
                    token_program,
                    token::Transfer {
                        from: a.user_tokens.to_account_info(),
                        to: a.inventory.to_account_info(),
                        authority: user.clone(),
                    },
                ),
                units,
            )?;
            transfer_sol(&cash, &user, &sys, q.user_lamports, &[signer])?;
        }
        c.sold = q.sold;
        c.reserve = q.reserve;
        c.pending = c.pending.checked_add(q.fee).ok_or(Failure::Arithmetic)?;
        c.check_cash(cash.lamports())?;
        if c.sold == SALE {
            c.stage = 1;
        }
        emit!(Traded {
            mint: c.mint,
            trader: user.key(),
            buy,
            units,
            lamports: q.user_lamports,
            fee: q.fee,
            sold: c.sold
        });
        Ok(())
    }

    // Anyone may pay to settle. The only permitted destination is the stored beneficiary.
    pub fn settle(ctx: Context<Settle>) -> Result<()> {
        let a = ctx.accounts;
        payout(&mut a.curve, &a.cash, &a.recipient, &a.system_program)
    }

    // Settle all prior fees atomically. The new address receives only future credits.
    pub fn reassign(ctx: Context<Reassign>) -> Result<()> {
        let a = ctx.accounts;
        recipient_ok(&a.next)?;
        require!(a.next.key() != a.recipient.key(), Failure::Role);
        payout(&mut a.curve, &a.cash, &a.recipient, &a.system_program)?;
        a.curve.beneficiary = a.next.key();
        emit!(Assigned {
            mint: a.curve.mint,
            authority: a.deployer.key(),
            old: a.recipient.key(),
            new: a.next.key()
        });
        Ok(())
    }

    // AMM v4 has no native creator split. Voluntary SOL rewards are independently accounted.
    pub fn fund_rewards(
        ctx: Context<FundRewards>,
        lamports: u64,
        expected_recipient: Pubkey,
    ) -> Result<()> {
        let a = ctx.accounts;
        require!(
            lamports > 0 && a.curve.beneficiary == expected_recipient,
            Failure::Role
        );
        transfer_sol(
            &a.funder.to_account_info(),
            &a.cash.to_account_info(),
            &a.system_program.to_account_info(),
            lamports,
            &[],
        )?;
        a.curve.pending = a
            .curve
            .pending
            .checked_add(lamports)
            .ok_or(Failure::Arithmetic)?;
        emit!(Funded {
            mint: a.curve.mint,
            source: a.funder.key(),
            recipient: expected_recipient,
            lamports
        });
        Ok(())
    }

    pub fn graduate(ctx: Context<Graduate>, budget: u64) -> Result<()> {
        graduation::migrate(ctx, budget)
    }
}

fn recipient_ok(account: &SystemAccount) -> Result<()> {
    use solana_curve25519::edwards::{validate_edwards, PodEdwardsPoint};
    require!(
        account.key() != Pubkey::default()
            && validate_edwards(&PodEdwardsPoint(account.key().to_bytes()))
            && account.data_is_empty(),
        Failure::Role
    );
    Ok(())
}

fn transfer_sol<'a>(
    from: &AccountInfo<'a>,
    to: &AccountInfo<'a>,
    sys: &AccountInfo<'a>,
    amount: u64,
    signers: &[&[&[u8]]],
) -> Result<()> {
    if amount == 0 {
        return Ok(());
    }
    system_program::transfer(
        CpiContext::new_with_signer(
            sys.clone(),
            system_program::Transfer {
                from: from.clone(),
                to: to.clone(),
            },
            signers,
        ),
        amount,
    )
}

fn payout<'a>(
    c: &mut Account<'a, Curve>,
    cash: &SystemAccount<'a>,
    recipient: &UncheckedAccount<'a>,
    sys: &Program<'a, System>,
) -> Result<()> {
    let amount = c.pending;
    if amount == 0 {
        return Ok(());
    }
    let signer: &[&[u8]] = &[b"cash", c.mint.as_ref(), &[c.cash_bump]];
    transfer_sol(
        &cash.to_account_info(),
        &recipient.to_account_info(),
        &sys.to_account_info(),
        amount,
        &[signer],
    )?;
    c.pending = 0;
    c.check_cash(cash.lamports())?;
    emit!(Paid {
        mint: c.mint,
        recipient: recipient.key(),
        lamports: amount
    });
    Ok(())
}

#[account]
#[derive(InitSpace)]
pub struct Curve {
    pub mint: Pubkey,
    pub deployer: Pubkey,
    pub creator: Pubkey,
    pub beneficiary: Pubkey,
    pub market: Pubkey,
    pub amm: Pubkey,
    pub sold: u64,
    pub reserve: u64,
    pub pending: u64,
    pub fee_bps: u16,
    pub stage: u8, // 0 trading, 1 completed, 2 migrated
    pub bump: u8,
    pub cash_bump: u8,
}

impl Curve {
    fn check_cash(&self, balance: u64) -> Result<()> {
        let total = self
            .reserve
            .checked_add(self.pending)
            .and_then(|v| v.checked_add(Rent::get().ok()?.minimum_balance(0)))
            .ok_or(Failure::Arithmetic)?;
        require!(balance >= total, Failure::Backing);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Launch<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    pub creator: SystemAccount<'info>,
    #[account(init,payer=payer,mint::decimals=6,mint::authority=cash)]
    pub mint: Box<Account<'info, Mint>>,
    #[account(init,payer=payer,space=8+Curve::INIT_SPACE,seeds=[b"curve",mint.key().as_ref()],bump)]
    pub curve: Box<Account<'info, Curve>>,
    #[account(mut,seeds=[b"cash",mint.key().as_ref()],bump)]
    pub cash: SystemAccount<'info>,
    #[account(init,payer=payer,seeds=[b"inventory",mint.key().as_ref()],bump,token::mint=mint,token::authority=cash)]
    pub inventory: Box<Account<'info, TokenAccount>>,
    /// CHECK: canonical PDA checked here and by Metaplex.
    #[account(mut,seeds=[b"metadata",metadata_program.key().as_ref(),mint.key().as_ref()],bump,seeds::program=metadata_program.key())]
    pub metadata: UncheckedAccount<'info>,
    pub metadata_program: Program<'info, Metadata>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct Trade<'info> {
    #[account(mut)]
    pub trader: Signer<'info>,
    #[account(mut,seeds=[b"curve",curve.mint.as_ref()],bump=curve.bump)]
    pub curve: Account<'info, Curve>,
    #[account(mut,seeds=[b"cash",curve.mint.as_ref()],bump=curve.cash_bump)]
    pub cash: SystemAccount<'info>,
    #[account(mut,seeds=[b"inventory",curve.mint.as_ref()],bump,token::authority=cash,constraint=inventory.mint==curve.mint)]
    pub inventory: Account<'info, TokenAccount>,
    #[account(mut,token::authority=trader,constraint=user_tokens.mint==curve.mint)]
    pub user_tokens: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Settle<'info> {
    #[account(mut,seeds=[b"curve",curve.mint.as_ref()],bump=curve.bump)]
    pub curve: Account<'info, Curve>,
    #[account(mut,seeds=[b"cash",curve.mint.as_ref()],bump=curve.cash_bump)]
    pub cash: SystemAccount<'info>,
    /// CHECK: address is the only beneficiary of the recorded fees.
    #[account(mut,address=curve.beneficiary)]
    pub recipient: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Reassign<'info> {
    #[account(address=curve.deployer)]
    pub deployer: Signer<'info>,
    #[account(mut,seeds=[b"curve",curve.mint.as_ref()],bump=curve.bump)]
    pub curve: Account<'info, Curve>,
    #[account(mut,seeds=[b"cash",curve.mint.as_ref()],bump=curve.cash_bump)]
    pub cash: SystemAccount<'info>,
    /// CHECK: the old recipient must be paid before its assignment ends.
    #[account(mut,address=curve.beneficiary)]
    pub recipient: UncheckedAccount<'info>,
    pub next: SystemAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct FundRewards<'info> {
    #[account(mut)]
    pub funder: Signer<'info>,
    #[account(mut,seeds=[b"curve",curve.mint.as_ref()],bump=curve.bump)]
    pub curve: Account<'info, Curve>,
    #[account(mut,seeds=[b"cash",curve.mint.as_ref()],bump=curve.cash_bump)]
    pub cash: SystemAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[event]
pub struct Launched {
    pub mint: Pubkey,
    pub deployer: Pubkey,
    pub creator: Pubkey,
    pub fee_bps: u16,
}
#[event]
pub struct Traded {
    pub mint: Pubkey,
    pub trader: Pubkey,
    pub buy: bool,
    pub units: u64,
    pub lamports: u64,
    pub fee: u64,
    pub sold: u64,
}
#[event]
pub struct Assigned {
    pub mint: Pubkey,
    pub authority: Pubkey,
    pub old: Pubkey,
    pub new: Pubkey,
}
#[event]
pub struct Paid {
    pub mint: Pubkey,
    pub recipient: Pubkey,
    pub lamports: u64,
}
#[event]
pub struct Funded {
    pub mint: Pubkey,
    pub source: Pubkey,
    pub recipient: Pubkey,
    pub lamports: u64,
}
#[event]
pub struct Graduated {
    pub mint: Pubkey,
    pub amm: Pubkey,
    pub lp_burned: u64,
    pub cost: u64,
}

#[error_code]
pub enum Failure {
    #[msg("Invalid token details or reward rate")]
    InvalidInput,
    #[msg("Wallet role or reward destination mismatch")]
    Role,
    #[msg("Incorrect curve stage")]
    Stage,
    #[msg("Quantity outside remaining supply or too small")]
    Quantity,
    #[msg("Price exceeded the supplied limit")]
    Slippage,
    #[msg("Arithmetic overflow")]
    Arithmetic,
    #[msg("Insufficient backing")]
    Backing,
    #[msg("Invalid AMM v4 migration accounts or cost")]
    Migration,
}
