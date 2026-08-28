from dataclasses import dataclass

class CRMError(Exception): pass

@dataclass
class CRMService:
    async def get_customer_360(self, db, customer_id): return {}
    async def get_or_create_profile(self, db, customer_id): return type('P', (), {'id': customer_id, 'engagement_score': 0, 'churn_risk_score': 0})()
    async def add_tag(self, db, profile_id, tag_id, user_id=None): pass
    async def remove_tag(self, db, profile_id, tag_id): pass
    async def log_interaction(self, db, customer_id, **kwargs): return type('I', (), {'id': 1})()
    async def refresh_scores(self, db, profile_id): return type('P', (), {'engagement_score': 0, 'churn_risk_score': 0})()

@dataclass
class CampaignService:
    async def launch_campaign(self, db, campaign, user_id=None): return {'status': 'launched'}
    async def get_performance(self, db, campaign_id): return {}

@dataclass
class LeadScoringEngine:
    async def score_and_auto_qualify(self, db, lead): return 50, 'scored'

@dataclass
class WorkflowEngine:
    async def trigger(self, db, trigger, **kwargs): pass

crm_service = CRMService()
campaign_service = CampaignService()
lead_scoring_engine = LeadScoringEngine()
workflow_engine = WorkflowEngine()
