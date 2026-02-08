# Phase 7 - Security Notes

## Encryption
- Records are encrypted client-side using the derived key.
- SQLite stores ciphertext only, but metadata (template names, timestamps) is visible.

## Limitations
- Client device compromise can expose data.
- Browser storage is subject to user-controlled deletion.

## Best Practices
- Use strong passwords and re-key periodically.
- Keep SQLite exports in secure storage.
