class ETLService:
    async def run_etl(self, db, source, target, params=None): return {'status': 'ok'}
    async def get_status(self, job_id): return {'status': 'idle'}

etl_service = ETLService()
