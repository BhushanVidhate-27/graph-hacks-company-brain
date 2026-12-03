"""app/knowledge.py — document → proposal pipeline (upload, extract, ingest)."""

from __future__ import annotations

import io
import re
from pathlib import Path
from typing import Any

from app import object_storage, pipeline, store

ALLOWED_EXT = {".pdf", ".txt", ".md", ".csv", ".docx"}
MAX_BYTES = 20 * 1024 * 1024  # 20MB


def _clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "")).strip()


def _extract_pdf(raw: bytes) -> str:
    from pypdf import PdfReader
    reader = PdfReader(io.BytesIO(raw))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def _extract_docx(raw: bytes) -> str:
    from docx import Document
    import io

    doc = Document(io.BytesIO(raw))
    return "\n".join(p.text for p in doc.paragraphs)


def _extract_csv(raw: bytes) -> str:
    try:
        return raw.decode("utf-8", errors="ignore")
    except Exception:
        return ""


def _chunk_lines(text: str, size: int = 500) -> list[str]:
    text = _clean_text(text)
    if not text:
        return []
    # Split on sentence-ish boundaries, then fall back to sliding word windows.
        # Keep chunks small enough to be useful as proposals.
    sentences = re.split(r"(?<=[.!?])\s+", text)
    out, buf = [], ""
    for s in sentences:
        s = s.strip()
        if not s:
            continue
        if len(buf) + len(s) + 1 <= size:
            buf = f"{buf} {s}".strip()
        else:
            if buf:
                out.append(buf)
            buf = s
    if buf:
        out.append(buf)
    return out[:40]


def ingest(account_id: str, filename: str, raw: bytes, *, workspace_id: str | None = None,
           create_proposals: bool = True) -> dict[str, Any]:
    workspace = store.resolve_workspace_id(account_id, workspace_id)
    ext = Path(filename or "").suffix.lower()
    if ext not in ALLOWED_EXT:
        raise ValueError("Unsupported file type. Allowed: PDF, DOCX, TXT, MD, CSV.")
    if len(raw) > MAX_BYTES:
        raise ValueError("File too large (20MB max).")

    if ext == ".pdf":
        text = _extract_pdf(raw)
    elif ext in (".txt", ".md"):
        text = raw.decode("utf-8", errors="ignore")
    elif ext == ".csv":
        text = _extract_csv(raw)
    elif ext == ".docx":
        text = _extract_docx(raw)
    else:
        text = ""

    if len(text) > 2_000_000:
        raise ValueError("Extracted text exceeds 2 million characters. Split this document before uploading.")
    chunks = pipeline.adopt_chunk(text)
    if not chunks:
        raise ValueError("No readable text was found. Scanned PDFs need OCR before upload.")

    # Canonical storage: original bytes -> object storage, parsed text -> chunks,
    # embeddings -> document_chunks, and outbox -> FalkorDB graph sync. Keep the
    # existing proposal flow intact for backwards compatibility.
    object_uri = object_storage.save_bytes(account_id, workspace, filename, raw)
    canonical = pipeline.persist_document(
        account_id,
        workspace_id=workspace,
        title=filename,
        chunks=chunks,
        provenance={"source": filename, "object_uri": object_uri},
        source_kind="upload",
        object_uri=object_uri,
    )
    proposals = []
    if create_proposals:
        for i, chunk in enumerate(chunks[:40]):
            if len(chunk) >= 24:
                proposals.append(store.create_proposal(
                    account_id, category="company" if i == 0 else "knowledge", text=chunk[:4000],
                    evidence={"source": filename, "chunk": i + 1, "workspace_id": workspace}, confidence=0.6,
                ))
    return {
        "filename": filename,
        "workspace_id": workspace,
        "extracted_chars": len(text),
        "chunks": len(chunks),
        "proposals": len(proposals),
        "proposal_ids": [p["id"] for p in proposals],
        "object_uri": object_uri,
        "canonical_document_id": canonical["document_id"],
        "canonical_chunks": canonical["chunk_count"],
    }
