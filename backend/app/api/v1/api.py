from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    users,
    inventory,
    finance,
    hr,
    sales,
    crm,
    procurement,
    bi,
    support,
    customer,
    order,
    pricing,
    product,
    report,
    sales_representative,
    subscription,
    # Phase 2 — new modules
    projects,
    quality,
    settings,
    calendar,
    messages,
    notifications,
    hse,
    # Phase 3 — previously missing
    documents,
    contracts,
    budget,
)

api_router = APIRouter()

# Auth & Users
api_router.include_router(auth.router,                    prefix="/auth",                    tags=["Auth"])
api_router.include_router(users.router,                   prefix="/users",                   tags=["Users"])

# Sales & CRM
api_router.include_router(sales.router,                   prefix="/sales",                   tags=["Sales"])
api_router.include_router(crm.router,                     prefix="/crm",                     tags=["CRM"])
api_router.include_router(customer.router,                prefix="/customer",                tags=["Customer"])
api_router.include_router(sales_representative.router,    prefix="/sales_representative",    tags=["Sales Representative"])
api_router.include_router(order.router,                   prefix="/order",                   tags=["Order"])
api_router.include_router(pricing.router,                 prefix="/pricing",                 tags=["Pricing"])
api_router.include_router(product.router,                 prefix="/product",                 tags=["Product"])
api_router.include_router(subscription.router,            prefix="/subscription",            tags=["Subscription"])

# Finance & Accounting
api_router.include_router(finance.router,                 prefix="/accounting",              tags=["Accounting"])

# Operations
api_router.include_router(inventory.router,               prefix="/inventory",               tags=["Inventory"])
api_router.include_router(procurement.router,             prefix="/procurement",             tags=["Procurement"])

# HR & Payroll
api_router.include_router(hr.router,                      prefix="/hr",                      tags=["HR"])

# BI & Reports
api_router.include_router(bi.router,                      prefix="/bi",                      tags=["BI"])
api_router.include_router(report.router,                  prefix="/report",                  tags=["Report"])

# Support
api_router.include_router(support.router,                 prefix="/support",                 tags=["Support"])

# Phase 2 — Projects, Quality, Settings, Calendar, Messages, Notifications, HSE
api_router.include_router(projects.router,                prefix="/projects",                tags=["Projects"])
api_router.include_router(quality.router,                 prefix="/quality",                 tags=["Quality"])
api_router.include_router(settings.router,                prefix="/settings",                tags=["Settings"])
api_router.include_router(calendar.router,                prefix="/calendar",                tags=["Calendar"])
api_router.include_router(messages.router,                prefix="/messages",                tags=["Messages"])
api_router.include_router(notifications.router,           prefix="/notifications",           tags=["Notifications"])
api_router.include_router(hse.router,                     prefix="/hse",                     tags=["HSE"])

# Phase 3 — Documents, Contracts, Budget
api_router.include_router(documents.router,               prefix="/documents",               tags=["Documents"])
api_router.include_router(contracts.router,               prefix="/contracts",               tags=["Contracts"])
api_router.include_router(budget.router,                  prefix="/budget",                  tags=["Budget"])
