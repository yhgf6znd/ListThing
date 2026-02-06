# Phase 0 - Merge Strategy (V1)

## Summary
The V1 approach uses explicit, user-driven import modes for SQLite file collaboration. CRDT-based automatic merges (e.g., Automerge, Yjs) are noted as future options but not required for V1.

## References (Popular Projects)
- Automerge (CRDT, local-first collaboration): https://github.com/automerge/automerge
- Yjs (CRDT, offline-first collaboration): https://docs.yjs.dev/

## Options Considered

### Option A: Explicit Import Modes (V1 Choice)
Importing a `.sqlite` file prompts the user to choose a merge mode:
- Replace local
- Keep local
- Keep imported
- Append (new IDs for conflicts)

**Pros**
- Simple to implement and reason about.
- Deterministic and transparent to the user.
- Avoids adding large CRDT dependencies.

**Cons**
- Manual conflict resolution required for overlapping edits.
- No automatic real-time sync.

### Option B: CRDT-based Merging (Automerge/Yjs)
Use CRDTs to allow multi-device edits with automatic merging, even offline.

**Pros**
- Automatic conflict resolution.
- Strong offline and real-time collaboration story.
- Proven by popular local-first projects.

**Cons**
- Larger bundle size and complexity.
- Requires more invasive model changes (CRDT data types vs simple rows).
- Potentially harder to integrate with SQLite file export.

## Decision
**V1 will use explicit import modes with deterministic rules and a merge log.**
CRDT integration is deferred until after SQLite export/import is stable.

## Merge Rules (V1)
1. If `replace`: overwrite local DB with imported DB.
2. If `keep-local`: ignore imported DB.
3. If `keep-imported`: switch to imported DB.
4. If `append`: append templates/records; if ID collisions exist, mint new IDs and remap references.

## Future Work (V2+)
- Field-level conflict resolution UI.
- CRDT exploration with Automerge or Yjs.
- Optional “dry run” merge preview.
