class _SocialService:
    async def send_message(self, db, account_id, customer_id, message): return {'status': 'sent'}
    async def handle_incoming_message(self, db, account_id, update): return {'status': 'received'}
    async def receive_webhook(self, db, payload): return {'status': 'received'}

instagram_service = _SocialService()
telegram_service = _SocialService()
whatsapp_service = _SocialService()
