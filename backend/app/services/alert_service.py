# backend/app/services/alert_service.py
from typing import Optional, List

class AlertService:
    async def send_alert(self, message: str, level: str = 'info', user_ids: Optional[List[int]] = None):
        pass
    async def get_alerts(self, user_id: int) -> List[dict]:
        return []

alert_service = AlertService()
