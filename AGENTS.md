# Architecture Rules

- Keep Field Marshal TRON gas funds in a per-member balance with an append-only ledger; change balances only through security-definer database functions so withdrawal reservations and refunds stay atomic and auditable.
- Handle one-off card debits through security-definer functions that validate an authenticated admin, tie charges to a specific funding record, and write the card transaction and admin audit log atomically, preventing hidden or replayed charges.
- Use Lovable-managed email delivery for account and app emails; keep feature-specific sends in their own server functions because delivery, retries, suppression, and unsubscribe handling are platform-owned.