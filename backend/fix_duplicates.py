"""
fix_duplicates.py
Adds __table_args__ = {'extend_existing': True} to all ORM model
classes that have a __tablename__ but no __table_args__, in targeted
files known to have duplicate SQLAlchemy mapper registrations.
"""
import re
import pathlib


def fix_file(path: str) -> bool:
    p = pathlib.Path(path)
    if not p.exists():
        print(f"  SKIP (not found): {path}")
        return False

    content = p.read_text(encoding="utf-8", errors="replace")
    lines = content.split("\n")
    out = []
    i = 0
    changed = False

    while i < len(lines):
        line = lines[i]
        out.append(line)

        # Detect class definition that inherits from Base
        m = re.match(r'^class (\w+)\(.*\bBase\b.*\):', line)
        if m:
            # Look ahead up to 25 lines for __tablename__ / __table_args__
            tablename_idx = -1
            table_args_idx = -1
            for j in range(i + 1, min(i + 25, len(lines))):
                if re.match(r'^class ', lines[j]):   # next class found
                    break
                if "__tablename__" in lines[j] and tablename_idx < 0:
                    tablename_idx = j
                if "__table_args__" in lines[j]:
                    table_args_idx = j
                    break

            if tablename_idx > 0 and table_args_idx < 0:
                # Gather lines up to and including __tablename__
                for k in range(i + 1, tablename_idx + 1):
                    out.append(lines[k])
                # Insert __table_args__ right after __tablename__
                indent = re.match(r'^(\s*)', lines[tablename_idx]).group(1)
                out.append(f'{indent}__table_args__ = {{"extend_existing": True}}')
                i = tablename_idx + 1
                changed = True
                continue

        i += 1

    if changed:
        p.write_text("\n".join(out), encoding="utf-8")
        print(f"  FIXED: {p.name}")
    else:
        print(f"  OK (no change needed): {p.name}")
    return changed


targets = [
    r"C:\TOP-WorX\backend\app\models\bi.py",
    r"C:\TOP-WorX\backend\app\models\budget.py",
    r"C:\TOP-WorX\backend\app\core\accounting.py",
    r"C:\TOP-WorX\backend\app\models\finance.py",
    r"C:\TOP-WorX\backend\app\models\support.py",
    r"C:\TOP-WorX\backend\app\crm\models\ticket.py",
    r"C:\TOP-WorX\backend\app\sales\models\pricing.py",
    r"C:\TOP-WorX\backend\app\sales\models\product.py",
    r"C:\TOP-WorX\backend\app\sales\models\subscription.py",
    r"C:\TOP-WorX\backend\app\sales\models\order.py",
    r"C:\TOP-WorX\backend\app\sales\models\marketing.py",
    r"C:\TOP-WorX\backend\app\sales\models\documents.py",
    r"C:\TOP-WorX\backend\app\sales\models\workflow.py",
    r"C:\TOP-WorX\backend\app\sales\models\sales_representative.py",
    r"C:\TOP-WorX\backend\app\sales\models\customer_activity.py",
]

total = sum(1 for t in targets if fix_file(t))
print(f"\nDone — {total} file(s) patched.")
