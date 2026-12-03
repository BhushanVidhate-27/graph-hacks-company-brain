"""Brain authorization and workspace allocation. Existing company data stays put."""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException

from app import auth, db, store

KINDS = {"personal", "agent", "company"}


def _bind_legacy(account_id: str) -> None:
    """Give old label-only brains isolated workspaces, retaining company data."""
    with db.tenant_context(account_id), db.connect() as conn:
        if db.backend() == "postgres":
            conn.execute("SELECT id FROM accounts WHERE id = ? FOR UPDATE", (account_id,))
        owner = conn.execute(
            "SELECT id FROM users WHERE account_id = ? AND role = 'owner' ORDER BY created_at LIMIT 1",
            (account_id,),
        ).fetchone()
        rows = conn.execute(
            "SELECT b.* FROM brains b LEFT JOIN brain_workspaces w ON w.brain_id = b.id "
            "WHERE b.account_id = ? AND w.brain_id IS NULL ORDER BY b.created_at, b.id",
            (account_id,),
        ).fetchall()
        for brain in rows:
            _allocate(conn, brain, owner["id"] if owner else None)


def _allocate(conn, brain: dict, owner_user_id: str | None) -> None:
    account_id = brain["account_id"]
    used = conn.execute("SELECT brain_id FROM brain_workspaces WHERE workspace_id = ?", (account_id,)).fetchone()
    workspace = account_id if brain["kind"] == "company" and not used else brain["id"]
    now = store.now_iso()
    conn.execute(
        "INSERT INTO workspaces (id, tenant_id, account_id, name, is_default, graph_name, created_at, updated_at) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
        (workspace, account_id, account_id, brain["name"], workspace == account_id, workspace, now, now),
    )
    conn.execute(
        "INSERT INTO brain_workspaces (brain_id, workspace_id, owner_user_id) VALUES (?, ?, ?) "
        "ON CONFLICT(brain_id) DO NOTHING", (brain["id"], workspace, owner_user_id),
    )


def list_for(identity: auth.Identity) -> list[dict[str, Any]]:
    _bind_legacy(identity.account["id"])
    with db.tenant_context(identity.account["id"]), db.connect() as conn:
        rows = conn.execute(
            "SELECT b.*, w.workspace_id, w.owner_user_id FROM brains b "
            "JOIN brain_workspaces w ON w.brain_id = b.id WHERE b.account_id = ? ORDER BY b.created_at, b.id",
            (identity.account["id"],),
        ).fetchall()
    return [dict(row) for row in rows if
            (not identity.workspace_id or row["workspace_id"] == identity.workspace_id) and
            (row["kind"] != "personal" or (identity.via == "session" and row["owner_user_id"] == identity.user["id"]))]


def require(identity: auth.Identity, brain_id: str, *, write: bool = False) -> dict:
    brain = next((b for b in list_for(identity) if b["id"] == brain_id), None)
    if brain is None:
        raise HTTPException(404, "Brain not found.")
    if write and brain["kind"] != "personal" and identity.user.get("role") not in {"owner", "admin", "editor"}:
        raise HTTPException(403, "Your role cannot change this brain.")
    return brain


def workspace_for(identity: auth.Identity, *, brain_id: str | None = None, workspace_id: str | None = None) -> str:
    if brain_id:
        brain = require(identity, brain_id)
        if workspace_id and workspace_id != brain["workspace_id"]:
            raise HTTPException(422, "brain_id and workspace_id do not match.")
        return brain["workspace_id"]
    workspace = workspace_id or identity.workspace_id or store.default_workspace_id(identity.account["id"])
    if identity.workspace_id and workspace != identity.workspace_id:
        raise HTTPException(403, "This agent key is restricted to its brain.")
    if store.get_workspace(identity.account["id"], workspace) is None:
        raise HTTPException(404, "Workspace not found.")
    with db.connect() as conn:
        bound = conn.execute("SELECT brain_id FROM brain_workspaces WHERE workspace_id = ?", (workspace,)).fetchone()
    if bound:
        require(identity, bound["brain_id"])
    return workspace


def create(identity: auth.Identity, kind: str) -> dict:
    auth.require_session(identity)
    if kind not in KINDS:
        raise HTTPException(422, "Choose personal, agent, or company.")
    existing = next((b for b in list_for(identity) if b["kind"] == kind), None)
    if existing:
        return existing
    if kind != "personal" and identity.user.get("role") not in {"owner", "admin"}:
        raise HTTPException(403, "Only an owner or admin can create shared brains.")
    account_id = identity.account["id"]
    brain = {"id": store.new_id("brain"), "account_id": account_id,
             "kind": kind, "name": f"{kind.title()} brain", "created_at": store.now_iso()}
    with db.tenant_context(account_id), db.connect() as conn:
        if db.backend() == "postgres":
            conn.execute("SELECT id FROM accounts WHERE id = ? FOR UPDATE", (account_id,))
        else:
            conn.execute("UPDATE accounts SET name = name WHERE id = ?", (account_id,))
        existing = conn.execute(
            "SELECT b.id FROM brains b JOIN brain_workspaces w ON w.brain_id = b.id "
            "WHERE b.account_id = ? AND b.kind = ? AND (b.kind <> 'personal' OR w.owner_user_id = ?)",
            (account_id, kind, identity.user["id"]),
        ).fetchone()
        if existing:
            brain_id = existing["id"]
        else:
            conn.execute("INSERT INTO brains (id, account_id, kind, name, created_at) VALUES (?, ?, ?, ?, ?)",
                         tuple(brain[k] for k in ("id", "account_id", "kind", "name", "created_at")))
            _allocate(conn, brain, identity.user["id"])
            brain_id = brain["id"]
    return require(identity, brain_id)
