# Sensei Node Security Specification (Hardened)

## Data Invariants
1. **Chat Privacy**: A user's chat messages (`/chats/{userId}/messages/*`) MUST only be accessible to that specific user.
2. **Identity Integrity**: The `uid` field in any document MUST match the authenticated user's ID.
3. **Generation Immutability**: Once a media generation is created, it cannot be modified.
4. **Email Verification**: Users must have a verified email to perform write operations (except for profile creation).
5. **Collection Scoping**: All user-specific data is strictly scoped under their UID or a path bound to their UID.

## The Dirty Dozen (Attack Vectors)
1. **Identity Spoofing (Create)**: Attempt to create a chat message with someone else's UID.
2. **Identity Spoofing (Update)**: Attempt to change the `uid` of a generation to a different user.
3. **Privilege Escalation**: Attempt to set own role to 'admin' during profile creation.
4. **Shadow Field Injection**: Attempt to add an `isVerified: true` field to a user profile.
5. **Path Traversal**: Attempt to use `../` or long junk strings in document IDs to bypass filters.
6. **Relational Leak**: Attempt to read messages from `/chats/user_A/messages` as `user_B`.
7. **Resource Poisoning**: Send a 1MB string for a message text to exhaust storage/billing.
8. **PII Scraping**: Attempt a list query on `/users` without a specific filter.
9. **State Jumping**: Attempt to modify a terminal field (e.g., changing a generation URL after creation).
10. **Timestamp Fraud**: Providing a client-side timestamp instead of `request.time`.
11. **Orphaned Message**: Creating a message for a non-existent chat session (if applicable).
12. **Denial of Wallet**: Triggering deep recursive `get()` calls in rules (though minimized here).

## Test Runner Logic
The hardened rules below are designed to return `PERMISSION_DENIED` for all the above payloads.
