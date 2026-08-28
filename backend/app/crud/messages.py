"""
Messages Module - CRUD Layer
TOP WorX ERP System
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional, Sequence

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.messages import Conversation, Message
from app.schemas.messages import ConversationCreate, MessageCreate


class ConversationCRUD:
    async def get(self, db: AsyncSession, conv_id: int) -> Optional[Conversation]:
        result = await db.execute(
            select(Conversation).where(Conversation.id == conv_id, Conversation.is_active == True)
        )
        return result.scalar_one_or_none()

    async def list_for_user(
        self, db: AsyncSession, user_id: int, offset: int = 0, limit: int = 50
    ) -> tuple[int, Sequence[Conversation]]:
        # Filter conversations where user is a participant
        # JSON array contains check — works in PostgreSQL with cast
        from sqlalchemy import cast, String
        where = and_(
            Conversation.is_active == True,
            Conversation.participant_ids.contains([user_id]),  # type: ignore[attr-defined]
        )
        count = await db.execute(select(func.count()).select_from(Conversation).where(where))
        rows = await db.execute(
            select(Conversation)
            .where(where)
            .order_by(Conversation.last_message_at.desc().nullslast())
            .offset(offset)
            .limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(self, db: AsyncSession, data: ConversationCreate, *, user_id: int) -> Conversation:
        # Ensure creator is in participants
        participants = list(set(data.participant_ids + [user_id]))
        obj = Conversation(
            title=data.title,
            is_group=data.is_group,
            participant_ids=participants,
            created_by=user_id,
        )
        db.add(obj)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def archive(self, db: AsyncSession, obj: Conversation) -> None:
        obj.is_active = False
        await db.flush()


class MessageCRUD:
    async def get(self, db: AsyncSession, msg_id: int) -> Optional[Message]:
        result = await db.execute(select(Message).where(Message.id == msg_id))
        return result.scalar_one_or_none()

    async def list_for_conversation(
        self, db: AsyncSession, conv_id: int, offset: int = 0, limit: int = 50
    ) -> tuple[int, Sequence[Message]]:
        where = Message.conversation_id == conv_id
        count = await db.execute(select(func.count()).select_from(Message).where(where))
        rows = await db.execute(
            select(Message).where(where).order_by(Message.created_at).offset(offset).limit(limit)
        )
        return count.scalar_one(), rows.scalars().all()

    async def create(
        self, db: AsyncSession, conv: Conversation, data: MessageCreate, *, user_id: int
    ) -> Message:
        obj = Message(conversation_id=conv.id, sender_id=user_id, body=data.body)
        db.add(obj)
        conv.last_message_at = datetime.now(timezone.utc)
        await db.flush()
        await db.refresh(obj)
        return obj

    async def mark_read(self, db: AsyncSession, obj: Message) -> Message:
        obj.is_read = True
        await db.flush()
        return obj

    async def count_unread(self, db: AsyncSession, user_id: int) -> int:
        # Messages in conversations the user participates in that are unread and not sent by them
        subq = (
            select(Conversation.id)
            .where(
                and_(
                    Conversation.is_active == True,
                    Conversation.participant_ids.contains([user_id]),  # type: ignore[attr-defined]
                )
            )
            .scalar_subquery()
        )
        result = await db.execute(
            select(func.count()).select_from(Message).where(
                and_(
                    Message.conversation_id.in_(subq),
                    Message.is_read == False,
                    Message.sender_id != user_id,
                )
            )
        )
        return result.scalar_one()


conversation_crud = ConversationCRUD()
message_crud = MessageCRUD()
