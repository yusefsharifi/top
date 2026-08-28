# backend/app/services/payroll_calculator.py
from dataclasses import dataclass, field
from decimal import Decimal
from typing import Optional, List

@dataclass
class PayrollCalculationResult:
    employee_id: int
    gross_salary: Decimal = Decimal('0')
    net_salary: Decimal = Decimal('0')
    total_deductions: Decimal = Decimal('0')
    total_allowances: Decimal = Decimal('0')
    tax_amount: Decimal = Decimal('0')
    insurance_amount: Decimal = Decimal('0')
    errors: List[str] = field(default_factory=list)

class PayrollCalculator:
    def calculate(self, employee, period=None) -> PayrollCalculationResult:
        return PayrollCalculationResult(employee_id=getattr(employee, 'id', 0))

payroll_calculator = PayrollCalculator()
