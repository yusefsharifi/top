# backend/app/api/v1/endpoints/finance.py
"""
Finance & Accounting Router
- از deps.py واقعی پروژه استفاده می‌کند (Session سینک)
- تمام Fake Dependencies حذف شده
- منطق کامل حسابداری یکپارچه شده
"""

from __future__ import annotations

from datetime import date
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import DBDep, CurrentUser
from app.core.accounting import (
    Accounting,
    AccountType,
    JournalEntry,
    AccountingError,
)
from app.models.finance import (
    Account,
    FiscalPeriod,
    JournalEntry as JournalEntryModel,
)
from app.schemas.finance import (
    # Fiscal Period
    FiscalPeriodCreate,
    FiscalPeriodResponse,
    # Chart of Accounts
    AccountCreate,
    AccountUpdate,
    AccountResponse,
    AccountTreeResponse,
    AccountWithBalanceResponse,
    # Journal Entry
    JournalEntryCreate,
    JournalEntryUpdate,
    JournalEntryResponse,
    JournalEntryStatus,
    ReferenceType,
    # Reports
    TrialBalanceResponse,
    BalanceSheetResponse,
    IncomeStatementResponse,
    AgingReportResponse,
    InventoryValuationResponse,
    # Exchange Rate
    ExchangeRateCreate,
    # Contact Type
    ContactType,
)

router = APIRouter()


# ===========================================================================
# HELPER: دسترسی به سرویس حسابداری
# ===========================================================================

def _get_accounting_service(db: Session) -> Accounting:
    """
    یک نمونه از سرویس Accounting می‌سازد و
    حساب‌ها و اسناد موجود در DB را بارگذاری می‌کند.
    """
    service = Accounting()
    accounts = db.query(Account).filter(Account.is_active == True).all()
    for acc in accounts:
        service.add_account(acc)
    entries = db.query(JournalEntryModel).all()
    for entry in entries:
        service.journal_entries[entry.id] = entry
    return service


# ===========================================================================
# FISCAL PERIODS
# ===========================================================================

@router.post(
    "/periods",
    response_model=FiscalPeriodResponse,
    status_code=status.HTTP_201_CREATED,
    summary="ایجاد دوره مالی جدید",
)
def create_fiscal_period(
    data: FiscalPeriodCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> FiscalPeriodResponse:
    # بررسی تداخل با دوره‌های موجود
    existing = (
        db.query(FiscalPeriod)
        .filter(
            FiscalPeriod.year == data.year,
            FiscalPeriod.is_closed == False,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"یک دوره مالی باز برای سال {data.year} وجود دارد.",
        )

    period = FiscalPeriod(
        **data.model_dump(),
        created_by=current_user.id,
    )
    db.add(period)
    db.commit()
    db.refresh(period)
    return FiscalPeriodResponse.model_validate(period)


@router.get(
    "/periods",
    response_model=list[FiscalPeriodResponse],
    summary="لیست دوره‌های مالی",
)
def list_fiscal_periods(
    db: DBDep,
    current_user: CurrentUser,
    year: Optional[int] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
) -> list[FiscalPeriodResponse]:
    q = db.query(FiscalPeriod)
    if year is not None:
        q = q.filter(FiscalPeriod.year == year)
    rows = q.offset(offset).limit(limit).all()
    return [FiscalPeriodResponse.model_validate(r) for r in rows]


@router.post(
    "/periods/{period_id}/close",
    response_model=FiscalPeriodResponse,
    summary="بستن دوره مالی",
)
def close_fiscal_period(
    period_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> FiscalPeriodResponse:
    period = db.query(FiscalPeriod).filter(FiscalPeriod.id == period_id).first()
    if not period:
        raise HTTPException(status_code=404, detail="دوره مالی یافت نشد.")
    if period.is_closed:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="این دوره مالی قبلاً بسته شده است.",
        )
    period.is_closed = True
    period.closed_by = current_user.id
    db.commit()
    db.refresh(period)
    return FiscalPeriodResponse.model_validate(period)


# ===========================================================================
# CHART OF ACCOUNTS
# ===========================================================================

@router.post(
    "/accounts",
    response_model=AccountResponse,
    status_code=status.HTTP_201_CREATED,
    summary="ایجاد حساب جدید",
)
def create_account(
    data: AccountCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> AccountResponse:
    existing = db.query(Account).filter(Account.code == data.code).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"کد حساب '{data.code}' قبلاً ثبت شده است.",
        )
    account = Account(**data.model_dump(), created_by=current_user.id)
    db.add(account)
    db.commit()
    db.refresh(account)
    return AccountResponse.model_validate(account)


@router.get(
    "/accounts",
    response_model=list[AccountResponse],
    summary="لیست حساب‌ها",
)
def list_accounts(
    db: DBDep,
    current_user: CurrentUser,
    type: Optional[AccountType] = None,
    is_active: Optional[bool] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
) -> list[AccountResponse]:
    q = db.query(Account)
    if type is not None:
        q = q.filter(Account.type == type)
    if is_active is not None:
        q = q.filter(Account.is_active == is_active)
    rows = q.offset(offset).limit(limit).all()
    return [AccountResponse.model_validate(r) for r in rows]


@router.get(
    "/accounts/tree",
    response_model=list[AccountTreeResponse],
    summary="درخت حساب‌ها",
)
def get_account_tree(
    db: DBDep,
    current_user: CurrentUser,
) -> list[AccountTreeResponse]:
    # حساب‌های سطح اول (بدون والد)
    roots = (
        db.query(Account)
        .filter(Account.parent_id == None, Account.is_active == True)
        .all()
    )
    return [AccountTreeResponse.model_validate(r) for r in roots]


@router.get(
    "/accounts/{account_id}",
    response_model=AccountResponse,
    summary="جزئیات یک حساب",
)
def get_account(
    account_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> AccountResponse:
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="حساب یافت نشد.")
    return AccountResponse.model_validate(account)


@router.patch(
    "/accounts/{account_id}",
    response_model=AccountResponse,
    summary="بروزرسانی حساب",
)
def update_account(
    account_id: int,
    data: AccountUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> AccountResponse:
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="حساب یافت نشد.")

    if data.code and data.code != account.code:
        dup = db.query(Account).filter(Account.code == data.code).first()
        if dup:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"کد حساب '{data.code}' قبلاً ثبت شده است.",
            )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(account, field, value)
    account.updated_by = current_user.id

    db.commit()
    db.refresh(account)
    return AccountResponse.model_validate(account)


@router.delete(
    "/accounts/{account_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="حذف حساب",
)
def delete_account(
    account_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> None:
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="حساب یافت نشد.")

    # بررسی وجود اسناد مرتبط
    has_entries = (
        db.query(JournalEntryModel)
        .filter(JournalEntryModel.account_id == account_id)
        .first()
    )
    if has_entries:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="این حساب دارای اسناد حسابداری است و قابل حذف نیست.",
        )

    db.delete(account)
    db.commit()
    return None


@router.get(
    "/accounts/{account_id}/balance",
    response_model=AccountWithBalanceResponse,
    summary="مانده حساب",
)
def get_account_balance(
    account_id: int,
    db: DBDep,
    current_user: CurrentUser,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
) -> AccountWithBalanceResponse:
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="حساب یافت نشد.")

    service = _get_accounting_service(db)
    balance = service.get_account_balance(account_id, end_date or date.today())

    return AccountWithBalanceResponse.model_validate(
        {**account.__dict__, "balance": balance}
    )


# ===========================================================================
# JOURNAL ENTRIES
# ===========================================================================

@router.post(
    "/journal-entries",
    response_model=JournalEntryResponse,
    status_code=status.HTTP_201_CREATED,
    summary="ثبت سند حسابداری",
)
def create_journal_entry(
    data: JournalEntryCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> JournalEntryResponse:
    try:
        entry = JournalEntryModel(
            **data.model_dump(),
            created_by=current_user.id,
            status=JournalEntryStatus.DRAFT,
        )
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return JournalEntryResponse.model_validate(entry)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.get(
    "/journal-entries",
    response_model=list[JournalEntryResponse],
    summary="لیست اسناد حسابداری",
)
def list_journal_entries(
    db: DBDep,
    current_user: CurrentUser,
    status_filter: Optional[JournalEntryStatus] = None,
    reference_type: Optional[ReferenceType] = None,
    reference_id: Optional[int] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
) -> list[JournalEntryResponse]:
    q = db.query(JournalEntryModel)
    if status_filter is not None:
        q = q.filter(JournalEntryModel.status == status_filter)
    if reference_type is not None:
        q = q.filter(JournalEntryModel.reference_type == reference_type)
    if reference_id is not None:
        q = q.filter(JournalEntryModel.reference_id == reference_id)
    rows = q.offset(offset).limit(limit).all()
    return [JournalEntryResponse.model_validate(r) for r in rows]


@router.get(
    "/journal-entries/{entry_id}",
    response_model=JournalEntryResponse,
    summary="جزئیات سند حسابداری",
)
def get_journal_entry(
    entry_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> JournalEntryResponse:
    entry = db.query(JournalEntryModel).filter(JournalEntryModel.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="سند حسابداری یافت نشد.")
    return JournalEntryResponse.model_validate(entry)


@router.patch(
    "/journal-entries/{entry_id}",
    response_model=JournalEntryResponse,
    summary="بروزرسانی سند حسابداری",
)
def update_journal_entry(
    entry_id: int,
    data: JournalEntryUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> JournalEntryResponse:
    entry = db.query(JournalEntryModel).filter(JournalEntryModel.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="سند حسابداری یافت نشد.")
    if entry.status == JournalEntryStatus.POSTED:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="سند ثبت‌شده (Posted) قابل ویرایش نیست.",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(entry, field, value)
    entry.updated_by = current_user.id

    db.commit()
    db.refresh(entry)
    return JournalEntryResponse.model_validate(entry)


@router.delete(
    "/journal-entries/{entry_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="حذف سند حسابداری",
)
def delete_journal_entry(
    entry_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> None:
    entry = db.query(JournalEntryModel).filter(JournalEntryModel.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="سند حسابداری یافت نشد.")
    if entry.status == JournalEntryStatus.POSTED:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="سند ثبت‌شده (Posted) قابل حذف نیست.",
        )
    db.delete(entry)
    db.commit()
    return None


@router.post(
    "/journal-entries/{entry_id}/post",
    response_model=JournalEntryResponse,
    summary="تایید و ثبت نهایی سند",
)
def post_journal_entry(
    entry_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> JournalEntryResponse:
    entry = db.query(JournalEntryModel).filter(JournalEntryModel.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="سند حسابداری یافت نشد.")
    if entry.status == JournalEntryStatus.POSTED:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="این سند قبلاً ثبت نهایی شده است.",
        )

    try:
        # بررسی تراز بودن سند (بدهکار = بستانکار)
        service = _get_accounting_service(db)
        service.validate_journal_entry(entry)

        entry.status = JournalEntryStatus.POSTED
        entry.posted_by = current_user.id
        entry.posted_at = date.today()

        db.commit()
        db.refresh(entry)
        return JournalEntryResponse.model_validate(entry)
    except AccountingError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


@router.post(
    "/journal-entries/{entry_id}/reverse",
    response_model=JournalEntryResponse,
    status_code=status.HTTP_201_CREATED,
    summary="برگشت سند حسابداری",
)
def reverse_journal_entry(
    entry_id: int,
    db: DBDep,
    current_user: CurrentUser,
) -> JournalEntryResponse:
    original = db.query(JournalEntryModel).filter(JournalEntryModel.id == entry_id).first()
    if not original:
        raise HTTPException(status_code=404, detail="سند حسابداری یافت نشد.")
    if original.status != JournalEntryStatus.POSTED:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="فقط اسناد ثبت‌شده (Posted) قابل برگشت هستند.",
        )

    try:
        # ساخت سند معکوس
        reversal = JournalEntryModel(
            reference=f"REV-{original.reference}",
            description=f"برگشت سند: {original.description}",
            date=date.today(),
            status=JournalEntryStatus.POSTED,
            reversed_entry_id=original.id,
            created_by=current_user.id,
            posted_by=current_user.id,
            posted_at=date.today(),
        )
        # معکوس کردن آیتم‌های سند
        for line in original.lines:
            reversal.lines.append(
                type(line)(
                    account_id=line.account_id,
                    debit=line.credit,
                    credit=line.debit,
                    description=f"برگشت: {line.description}",
                )
            )
        db.add(reversal)
        original.is_reversed = True
        db.commit()
        db.refresh(reversal)
        return JournalEntryResponse.model_validate(reversal)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc


# ===========================================================================
# REPORTS
# ===========================================================================

@router.get(
    "/trial-balance",
    response_model=TrialBalanceResponse,
    summary="تراز آزمایشی",
)
def get_trial_balance(
    db: DBDep,
    current_user: CurrentUser,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
) -> TrialBalanceResponse:
    service = _get_accounting_service(db)
    data = service.get_trial_balance(as_of_date=end_date or date.today())
    return TrialBalanceResponse.model_validate({"rows": data})


@router.get(
    "/balance-sheet",
    response_model=BalanceSheetResponse,
    summary="ترازنامه",
)
def get_balance_sheet(
    db: DBDep,
    current_user: CurrentUser,
    as_of_date: Optional[date] = None,
) -> BalanceSheetResponse:
    service = _get_accounting_service(db)
    data = service.get_balance_sheet(as_of_date=as_of_date or date.today())
    return BalanceSheetResponse.model_validate(data)


@router.get(
    "/income-statement",
    response_model=IncomeStatementResponse,
    summary="صورت سود و زیان",
)
def get_income_statement(
    db: DBDep,
    current_user: CurrentUser,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
) -> IncomeStatementResponse:
    service = _get_accounting_service(db)
    _start = start_date or date(date.today().year, 1, 1)
    _end = end_date or date.today()
    data = service.get_income_statement(start_date=_start, end_date=_end)
    return IncomeStatementResponse.model_validate(data)


@router.get(
    "/aging",
    response_model=AgingReportResponse,
    summary="گزارش سنی دیون",
)
def get_aging_report(
    db: DBDep,
    current_user: CurrentUser,
    contact_type: ContactType = Query(...),
    as_of_date: Optional[date] = None,
) -> AgingReportResponse:
    service = _get_accounting_service(db)
    data = service.get_aging_report(
        contact_type=contact_type,
        as_of_date=as_of_date or date.today(),
    )
    return AgingReportResponse.model_validate(data)


@router.get(
    "/inventory-valuation",
    response_model=InventoryValuationResponse,
    summary="ارزیابی موجودی انبار",
)
def get_inventory_valuation(
    db: DBDep,
    current_user: CurrentUser,
    as_of_date: Optional[date] = None,
) -> InventoryValuationResponse:
    service = _get_accounting_service(db)
    data = service.get_inventory_valuation(
        as_of_date=as_of_date or date.today(),
    )
    return InventoryValuationResponse.model_validate(data)


# ===========================================================================
# EXCHANGE RATES
# ===========================================================================

@router.post(
    "/exchange-rates",
    response_model=ExchangeRateCreate,
    status_code=status.HTTP_201_CREATED,
    summary="ثبت نرخ ارز",
)
def create_exchange_rate(
    data: ExchangeRateCreate,
    db: DBDep,
    current_user: CurrentUser,
) -> ExchangeRateCreate:
    # TODO: پیاده‌سازی مدل ExchangeRate در دیتابیس
    return data


# ===========================================================================
# HEALTH CHECK
# ===========================================================================

@router.get("/health", summary="وضعیت سرویس مالی")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "finance"}
