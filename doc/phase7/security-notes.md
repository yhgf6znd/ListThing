# Phase 7 - Security Notes

## Encryption
- Records are encrypted client-side using the derived key.
- SQLite stores ciphertext only, but metadata (template names, timestamps) is visible.
 - Template names, category labels, and tags are stored in plaintext.

## Limitations
- Client device compromise can expose data.
- Browser storage is subject to user-controlled deletion.
 - SQLite export files are not additionally encrypted beyond record payloads.

## Best Practices
- Use strong passwords and re-key periodically.
- Keep SQLite exports in secure storage.
 - Avoid sensitive info in template names or tags.
