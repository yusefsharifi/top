class DashboardService:
    async def get_bi_dashboard(self, db, user_id=None): return {}
    async def get_kpis(self, db): return {}

dashboard_service = DashboardService()

class ReportBuilder:
    async def build(self, db, report_type, params=None): return {}
    async def list_templates(self, db): return []
    async def execute(self, db, template_id, params=None): return {}

report_builder = ReportBuilder()
