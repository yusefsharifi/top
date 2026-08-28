"""
Messages Module - FastAPI Router
TOP WorX ERP System

Register in api.py:
    from app.api.v1.endpoints import messages
    api_router.include_router(messages.router, prefix="/messages", tags=["Messages"])
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query, status

from app.api.deps import CurrentUser, DBDep
from app.crud.messages import conversation_crud, message_crud
from app.schemas.messages import (
    ConversationCreate,
    ConversationResponse,
    MessageCreate,
    MessageResponse,
    UnreadCountResponse,
)

router = APIRouter()


@router.get("/conversations", response_model=list[ConversationResponse])
async def list_conversations(
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[ConversationResponse]:
    _, rows = await conversation_crud.list_for_user(db, current_user.id, offset=offset, limit=limit)
    return [ConversationResponse.model_validate(r) for r in rows]


@router.post("/conversations", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED)
async def start_conversation(
    data: ConversationCreate, db: DBDep, current_user: CurrentUser
) -> ConversationResponse:
    obj = await conversation_crud.create(db, data, user_id=current_user.id)
    await db.commit()
    return ConversationResponse.model_validate(obj)


@router.get("/conversations/{conv_id}", response_model=list[MessageResponse])
async def get_conversation_messages(
    conv_id: int,
    db: DBDep,
    current_user: CurrentUser,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[MessageResponse]:
    conv = await conversation_crud.get(db, conv_id)
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
    _, rows = await message_crud.list_for_conversation(db, conv_id, offset=offset, limit=limit)
    return [MessageResponse.model_validate(r) for r in rows]


@router.post("/conversations/{conv_id}/reply", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def reply_to_conversation(
    conv_id: int, data: MessageCreate, db: DBDep, current_user: CurrentUser
) -> MessageResponse:
    conv = await conversation_crud.get(db, conv_id)
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
    obj = await message_crud.create(db, conv, data, user_id=current_user.id)
    await db.commit()
    return MessageResponse.model_validate(obj)


@router.delete("/conversations/{conv_id}", status_code=status.HTTP_204_NO_CONTENT)
async def archive_conversation(conv_id: int, db: DBDep, current_user: CurrentUser) -> None:
    conv = await conversation_crud.get(db, conv_id)
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
    await conversation_crud.archive(db, conv)
    await db.commit()


@router.get("/unread-count", response_model=UnreadCountResponse)
async def unread_count(db: DBDep, current_user: CurrentUser) -> UnreadCountResponse:
    count = await message_crud.count_unread(db, current_user.id)
    return UnreadCountResponse(unread_count=count)


@router.put("/{message_id}/read", response_model=MessageResponse)
async def mark_message_read(message_id: int, db: DBDep, current_user: CurrentUser) -> MessageResponse:
    obj = await message_crud.get(db, message_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    obj = await message_crud.mark_read(db, obj)
    await db.commit()
    return MessageResponse.model_validate(obj)
