class KPIService:
    async def get_dashboard(self, db, user_id=None): return {}
    async def get_kpi(self, db, kpi_id): return {}
    async def list_kpis(self, db): return []

kpi_service = KPIService()
