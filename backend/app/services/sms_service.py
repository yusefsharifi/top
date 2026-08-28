class SMSProviderError(Exception): pass

class SMSService:
    async def send_single(self, db, phone, customer_id=None, template_code=None, custom_message=None, variables=None, user_id=None): return {'status': 'sent'}
    async def send_bulk(self, db, phone_customer_pairs=None, template_code=None, campaign_id=None, user_id=None): return {'status': 'queued'}
    async def handle_inbound(self, db, phone, message_text, provider, external_id): return {'status': 'received'}

def _encrypt(text): return text

sms_service = SMSService()
