"""
Documents Module - FastAPI Router
TOP WorX ERP System

Pattern: Async SQLAlchemy, DBDep/CurrentUser from app.api.deps,
         Integer PKs, created_at/updated_at, is_active soft-delete.

Register in api.py:
    from app.api.v1.endpoints import documents
    api_router.include_router(documents.router, prefix="/documents", tags=["Documents"])
"""
from __future__ import annotations

import mimetypes
import os
import uuid
from datetime import datetime
from typing import Annotated, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from pydantic import BaseModel, ConfigDict, field_validator
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.api.deps import DBDep, CurrentUser
from app.models.base import Base

# ---------------------------------------------------------------------------
# Upload directory (override with env var in production)
# ---------------------------------------------------------------------------
UPLOAD_DIR = os.getenv("DOCUMENT_STORAGE_PATH", "/tmp/topworx_documents")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ---------------------------------------------------------------------------
# H1 SECURITY: File validation — allowed types, MIME check, size limit
# ---------------------------------------------------------------------------
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".xlsx", ".png", ".jpg", ".jpeg"}
ALLOWED_MIME_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "image/png",
    "image/jpeg",
}
MAX_UPLOAD_SIZE = 50 * 1024 * 1024  # 50 MB


def _validate_upload(file: UploadFile) -> None:
    """
    Validate file extension, MIME type, and size.
    Raises HTTP 400 for any violation.
    Security: extension check guards against disguised executables;
    MIME check guards against mismatched Content-Type headers.
    """
    filename = file.filename or ""
    ext = os.path.splitext(filename)[1].lower()

    # 1. Extension whitelist
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            detail=f"File type '{ext}' is not allowed. "
                   f"Permitted: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    # 2. MIME type check (from Content-Type header or mimetypes fallback)
    declared_mime = file.content_type or mimetypes.guess_type(filename)[0] or ""
    # Strip parameters (e.g. "text/plain; charset=utf-8" → "text/plain")
    declared_mime = declared_mime.split(";")[0].strip()
    if declared_mime and declared_mime not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            detail=f"MIME type '{declared_mime}' is not allowed.",
        )

    # 3. Size limit — peek at content without buffering entire file twice
    # SpooledTemporaryFile supports seek; read a chunk to check declared size
    file.file.seek(0, 2)          # seek to end
    size = file.file.tell()
    file.file.seek(0)             # reset for subsequent read
    if size > MAX_UPLOAD_SIZE:
        mb = MAX_UPLOAD_SIZE // (1024 * 1024)
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            detail=f"File size {size:,} bytes exceeds the {mb} MB limit.",
        )


# ===========================================================================
# MODELS
# ===========================================================================

class DocumentFolder(Base):
    __tablename__ = "document_folders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    parent_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("document_folders.id", ondelete="SET NULL"), nullable=True
    )
    created_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )


class Document(Base):
    __tablename__ = "documents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)  # pdf, image, word, excel
    size: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    storage_path: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    folder_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("document_folders.id", ondelete="SET NULL"), nullable=True
    )
    tags: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)  # comma-separated
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
    updated_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    versions: Mapped[list["DocumentVersion"]] = relationship(
        "DocumentVersion", back_populates="document", cascade="all, delete-orphan"
    )
    comments: Mapped[list["DocumentComment"]] = relationship(
        "DocumentComment", back_populates="document", cascade="all, delete-orphan"
    )
    shares: Mapped[list["DocumentShare"]] = relationship(
        "DocumentShare", back_populates="document", cascade="all, delete-orphan"
    )


class DocumentVersion(Base):
    __tablename__ = "document_versions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    document_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    version_number: Mapped[int] = mapped_column(Integer, nullable=False)
    storage_path: Mapped[str] = mapped_column(String(500), nullable=False)
    changes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_by: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    document: Mapped["Document"] = relationship("Document", back_populates="versions")


class DocumentComment(Base):
    __tablename__ = "document_comments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    document_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    author_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    body: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    document: Mapped["Document"] = relationship("Document", back_populates="comments")


class DocumentShare(Base):
    __tablename__ = "document_shares"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    document_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    shared_with_user_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True
    )
    shared_with_email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    permission: Mapped[str] = mapped_column(String(20), nullable=False, default="view")  # view | edit
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    document: Mapped["Document"] = relationship("Document", back_populates="shares")


# ===========================================================================
# SCHEMAS
# ===========================================================================

_ro = ConfigDict(from_attributes=True)


class FolderCreate(BaseModel):
    name: str
    parent_id: Optional[int] = None


class FolderUpdate(BaseModel):
    name: Optional[str] = None
    parent_id: Optional[int] = None


class FolderResponse(BaseModel):
    model_config = _ro
    id: int
    name: str
    parent_id: Optional[int] = None
    created_by: Optional[int] = None
    created_at: datetime


class DocumentMetaUpdate(BaseModel):
    name: Optional[str] = None
    folder_id: Optional[int] = None
    # M4: Accept array from frontend; stored as comma-separated string
    tags: Optional[List[str]] = None


class DocumentResponse(BaseModel):
    model_config = _ro
    id: int
    name: str
    type: Optional[str] = None
    size: Optional[int] = None
    folder_id: Optional[int] = None
    # M4: Stored as comma-separated string, returned as array
    tags: Optional[List[str]] = None
    version: int

    @field_validator('tags', mode='before')
    @classmethod
    def _split_tags(cls, v):
        if isinstance(v, str):
            return [t.strip() for t in v.split(',') if t.strip()]
        return v
    is_active: bool
    created_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime


class VersionResponse(BaseModel):
    model_config = _ro
    id: int
    document_id: int
    version_number: int
    storage_path: str
    changes: Optional[str] = None
    created_by: Optional[int] = None
    created_at: datetime


class CommentCreate(BaseModel):
    body: str


class CommentResponse(BaseModel):
    model_config = _ro
    id: int
    document_id: int
    author_id: Optional[int] = None
    body: str
    created_at: datetime


class ShareCreate(BaseModel):
    shared_with_user_id: Optional[int] = None
    shared_with_email: Optional[str] = None
    permission: str = "view"
    expires_at: Optional[datetime] = None


class ShareResponse(BaseModel):
    model_config = _ro
    id: int
    document_id: int
    shared_with_user_id: Optional[int] = None
    shared_with_email: Optional[str] = None
    permission: str
    expires_at: Optional[datetime] = None
    created_at: datetime


# ===========================================================================
# HELPERS
# ===========================================================================

def _save_upload(file: UploadFile) -> tuple[str, int]:
    """Save UploadFile to disk. Returns (storage_path, size_bytes)."""
    ext = os.path.splitext(file.filename or "")[1]
    filename = f"{uuid.uuid4().hex}{ext}"
    path = os.path.join(UPLOAD_DIR, filename)
    content = file.file.read()
    with open(path, "wb") as f:
        f.write(content)
    return path, len(content)


def _doc_type(filename: str) -> str:
    ext = os.path.splitext(filename)[1].lower().lstrip(".")
    mapping = {
        "pdf": "pdf", "doc": "word", "docx": "word",
        "xls": "excel", "xlsx": "excel",
        "jpg": "image", "jpeg": "image", "png": "image", "gif": "image",
        "zip": "archive", "txt": "text",
    }
    return mapping.get(ext, ext or "other")




def _tags_to_str(tags: Optional[List[str]]) -> Optional[str]:
    """Convert tags list to comma-separated string for storage (M4)."""
    if tags is None:
        return None
    return ",".join(t.strip() for t in tags if t.strip()) or None

async def _get_doc(db: AsyncSession, doc_id: int) -> Document:
    result = await db.execute(
        select(Document).where(Document.id == doc_id, Document.is_active == True)
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Document not found")
    return doc


# ===========================================================================
# ROUTER
# ===========================================================================

router = APIRouter()


# ── Documents ────────────────────────────────────────────────────────────────

@router.get("", response_model=list[DocumentResponse])
async def list_documents(
    db: DBDep,
    current_user: CurrentUser,
    folder_id: Optional[int] = None,
    tags: Optional[str] = None,
    search: Optional[str] = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
) -> list[DocumentResponse]:
    from sqlalchemy import and_, or_
    conditions = [Document.is_active == True]
    if folder_id is not None:
        conditions.append(Document.folder_id == folder_id)
    if tags:
        conditions.append(Document.tags.contains(tags))
    if search:
        conditions.append(Document.name.ilike(f"%{search}%"))
    rows = await db.execute(
        select(Document).where(and_(*conditions)).offset(offset).limit(limit).order_by(Document.id.desc())
    )
    return [DocumentResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    db: DBDep,
    current_user: CurrentUser,
    file: UploadFile = File(...),
    folder_id: Optional[int] = Form(None),
    tags: Optional[str] = Form(None),
) -> DocumentResponse:
    # H1: Validate before saving — reject forbidden types/sizes
    _validate_upload(file)
    path, size = _save_upload(file)
    obj = Document(
        name=file.filename or "untitled",
        type=_doc_type(file.filename or ""),
        size=size,
        storage_path=path,
        folder_id=folder_id,
        tags=_tags_to_str(tags) if isinstance(tags, list) else tags,  # M4
        version=1,
        created_by=current_user.id,
        updated_by=current_user.id,
    )
    db.add(obj)
    await db.flush()
    # Record version 1
    db.add(DocumentVersion(
        document_id=obj.id,
        version_number=1,
        storage_path=path,
        changes="Initial upload",
        created_by=current_user.id,
    ))
    await db.commit()
    await db.refresh(obj)
    return DocumentResponse.model_validate(obj)


@router.get("/templates", response_model=list[DocumentResponse])
async def list_templates(db: DBDep, current_user: CurrentUser) -> list[DocumentResponse]:
    rows = await db.execute(
        select(Document).where(Document.is_active == True, Document.tags.contains("template"))
    )
    return [DocumentResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("/templates/{template_id}/create", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def create_from_template(
    template_id: int,
    data: DocumentMetaUpdate,
    db: DBDep,
    current_user: CurrentUser,
) -> DocumentResponse:
    tmpl = await _get_doc(db, template_id)
    import shutil
    ext = os.path.splitext(tmpl.storage_path or "")[1]
    new_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4().hex}{ext}")
    if tmpl.storage_path and os.path.exists(tmpl.storage_path):
        shutil.copy2(tmpl.storage_path, new_path)
    obj = Document(
        name=data.name or f"Copy of {tmpl.name}",
        type=tmpl.type,
        size=tmpl.size,
        storage_path=new_path,
        folder_id=data.folder_id or tmpl.folder_id,
        tags=data.tags,
        version=1,
        created_by=current_user.id,
        updated_by=current_user.id,
    )
    db.add(obj)
    await db.flush()
    db.add(DocumentVersion(
        document_id=obj.id, version_number=1,
        storage_path=new_path, changes="Created from template",
        created_by=current_user.id,
    ))
    await db.commit()
    await db.refresh(obj)
    return DocumentResponse.model_validate(obj)


@router.get("/folders", response_model=list[FolderResponse])
async def list_folders(
    db: DBDep,
    current_user: CurrentUser,
    parent_id: Optional[int] = None,
) -> list[FolderResponse]:
    from sqlalchemy import and_
    cond = DocumentFolder.parent_id == parent_id if parent_id is not None else DocumentFolder.parent_id.is_(None)
    rows = await db.execute(select(DocumentFolder).where(cond).order_by(DocumentFolder.name))
    return [FolderResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("/folders", response_model=FolderResponse, status_code=status.HTTP_201_CREATED)
async def create_folder(data: FolderCreate, db: DBDep, current_user: CurrentUser) -> FolderResponse:
    obj = DocumentFolder(**data.model_dump(), created_by=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return FolderResponse.model_validate(obj)


@router.put("/folders/{folder_id}", response_model=FolderResponse)
async def update_folder(folder_id: int, data: FolderUpdate, db: DBDep, current_user: CurrentUser) -> FolderResponse:
    result = await db.execute(select(DocumentFolder).where(DocumentFolder.id == folder_id))
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Folder not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    await db.commit()
    await db.refresh(obj)
    return FolderResponse.model_validate(obj)


@router.delete("/folders/{folder_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_folder(folder_id: int, db: DBDep, current_user: CurrentUser) -> None:
    from sqlalchemy import func as sqlfunc
    count_result = await db.execute(
        select(func.count()).select_from(Document).where(
            Document.folder_id == folder_id, Document.is_active == True
        )
    )
    if count_result.scalar_one() > 0:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Folder is not empty")
    result = await db.execute(select(DocumentFolder).where(DocumentFolder.id == folder_id))
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Folder not found")
    await db.delete(obj)
    await db.commit()


@router.get("/{doc_id}", response_model=DocumentResponse)
async def get_document(doc_id: int, db: DBDep, current_user: CurrentUser) -> DocumentResponse:
    obj = await _get_doc(db, doc_id)
    return DocumentResponse.model_validate(obj)


@router.put("/{doc_id}", response_model=DocumentResponse)
async def update_document(doc_id: int, data: DocumentMetaUpdate, db: DBDep, current_user: CurrentUser) -> DocumentResponse:
    obj = await _get_doc(db, doc_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        if field == 'tags' and isinstance(value, list):
            setattr(obj, 'tags', _tags_to_str(value))  # M4: list → comma string
        else:
            setattr(obj, field, value)
    obj.updated_by = current_user.id
    await db.commit()
    await db.refresh(obj)
    return DocumentResponse.model_validate(obj)


@router.delete("/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(doc_id: int, db: DBDep, current_user: CurrentUser) -> None:
    obj = await _get_doc(db, doc_id)
    obj.is_active = False
    obj.updated_by = current_user.id
    await db.commit()


@router.get("/{doc_id}/download")
async def download_document(doc_id: int, db: DBDep, current_user: CurrentUser) -> FileResponse:
    obj = await _get_doc(db, doc_id)
    if not obj.storage_path or not os.path.exists(obj.storage_path):
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="File not found on disk")
    media_type, _ = mimetypes.guess_type(obj.name)
    return FileResponse(
        path=obj.storage_path,
        filename=obj.name,
        media_type=media_type or "application/octet-stream",
    )


# ── Versions ──────────────────────────────────────────────────────────────────

@router.get("/{doc_id}/versions", response_model=list[VersionResponse])
async def list_versions(doc_id: int, db: DBDep, current_user: CurrentUser) -> list[VersionResponse]:
    await _get_doc(db, doc_id)
    rows = await db.execute(
        select(DocumentVersion).where(DocumentVersion.document_id == doc_id).order_by(DocumentVersion.version_number.desc())
    )
    return [VersionResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("/{doc_id}/versions", response_model=VersionResponse, status_code=status.HTTP_201_CREATED)
async def upload_version(
    doc_id: int,
    db: DBDep,
    current_user: CurrentUser,
    file: UploadFile = File(...),
    changes: Optional[str] = Form(None),
) -> VersionResponse:
    obj = await _get_doc(db, doc_id)
    # H1: Validate new version file
    _validate_upload(file)
    path, size = _save_upload(file)
    new_ver = obj.version + 1
    obj.version = new_ver
    obj.size = size
    obj.storage_path = path
    obj.updated_by = current_user.id
    ver = DocumentVersion(
        document_id=doc_id,
        version_number=new_ver,
        storage_path=path,
        changes=changes,
        created_by=current_user.id,
    )
    db.add(ver)
    await db.commit()
    await db.refresh(ver)
    return VersionResponse.model_validate(ver)


@router.post("/{doc_id}/versions/{version_id}/restore", response_model=DocumentResponse)
async def restore_version(doc_id: int, version_id: int, db: DBDep, current_user: CurrentUser) -> DocumentResponse:
    obj = await _get_doc(db, doc_id)
    result = await db.execute(
        select(DocumentVersion).where(DocumentVersion.id == version_id, DocumentVersion.document_id == doc_id)
    )
    ver = result.scalar_one_or_none()
    if not ver:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Version not found")
    obj.storage_path = ver.storage_path
    obj.version = ver.version_number
    obj.updated_by = current_user.id
    await db.commit()
    await db.refresh(obj)
    return DocumentResponse.model_validate(obj)


# ── Comments ──────────────────────────────────────────────────────────────────

@router.get("/{doc_id}/comments", response_model=list[CommentResponse])
async def list_comments(doc_id: int, db: DBDep, current_user: CurrentUser) -> list[CommentResponse]:
    await _get_doc(db, doc_id)
    rows = await db.execute(
        select(DocumentComment).where(DocumentComment.document_id == doc_id).order_by(DocumentComment.created_at)
    )
    return [CommentResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("/{doc_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
async def add_comment(doc_id: int, data: CommentCreate, db: DBDep, current_user: CurrentUser) -> CommentResponse:
    await _get_doc(db, doc_id)
    obj = DocumentComment(document_id=doc_id, author_id=current_user.id, body=data.body)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return CommentResponse.model_validate(obj)


@router.delete("/{doc_id}/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(doc_id: int, comment_id: int, db: DBDep, current_user: CurrentUser) -> None:
    result = await db.execute(
        select(DocumentComment).where(DocumentComment.id == comment_id, DocumentComment.document_id == doc_id)
    )
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Comment not found")
    await db.delete(obj)
    await db.commit()


# ── Shares ────────────────────────────────────────────────────────────────────

@router.get("/{doc_id}/shares", response_model=list[ShareResponse])
async def list_shares(doc_id: int, db: DBDep, current_user: CurrentUser) -> list[ShareResponse]:
    await _get_doc(db, doc_id)
    rows = await db.execute(
        select(DocumentShare).where(DocumentShare.document_id == doc_id)
    )
    return [ShareResponse.model_validate(r) for r in rows.scalars().all()]


@router.post("/{doc_id}/shares", response_model=ShareResponse, status_code=status.HTTP_201_CREATED)
async def create_share(doc_id: int, data: ShareCreate, db: DBDep, current_user: CurrentUser) -> ShareResponse:
    await _get_doc(db, doc_id)
    obj = DocumentShare(document_id=doc_id, **data.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return ShareResponse.model_validate(obj)


@router.delete("/{doc_id}/shares/{share_id}", status_code=status.HTTP_204_NO_CONTENT)
async def revoke_share(doc_id: int, share_id: int, db: DBDep, current_user: CurrentUser) -> None:
    result = await db.execute(
        select(DocumentShare).where(DocumentShare.id == share_id, DocumentShare.document_id == doc_id)
    )
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Share not found")
    await db.delete(obj)
    await db.commit()


# ── Audit log (lightweight — uses DocumentVersion history) ────────────────────

@router.get("/{doc_id}/audit", response_model=list[VersionResponse])
async def get_audit_log(doc_id: int, db: DBDep, current_user: CurrentUser) -> list[VersionResponse]:
    await _get_doc(db, doc_id)
    rows = await db.execute(
        select(DocumentVersion).where(DocumentVersion.document_id == doc_id).order_by(DocumentVersion.created_at.desc())
    )
    return [VersionResponse.model_validate(r) for r in rows.scalars().all()]
