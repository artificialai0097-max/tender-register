TENDER REGISTER — ONLINE PORTAL v6.7
PRIVATE TENDER FILE STORAGE EDITION

WHAT IS NEW
- Adds an All Equipment filter to Bidder Participation, populated from existing tender descriptions. It combines with the existing filters and is included in on-screen, print and Excel results; Clear Filters resets it.
- Adds advisory type-ahead suggestions for existing equipment/tender names, project sites, bidders, contractors, departments, modes and brands. Users can still enter new values; no existing records are renamed, merged or overwritten.
- Enforces DD/MM/YYYY display for ISO dates in dashboard/register stage details and tender dossier printouts; stored dates remain ISO for safe calculations and sync.
- Refreshes the service-worker cache so the updated date display is loaded after deployment.
- Adds a tender-wise private file library in the existing Documents section.
- Upload files against an individual tender and assign a document category.
- View/download files using short-lived signed URLs (5 minutes).
- Delete files from private storage.
- Stores file metadata in a separate `public.tender_documents` table.
- Stores actual files in a private Supabase Storage bucket named `tender-files`.
- 25 MB per-file limit.
- Allowed: PDF, DOC, DOCX, XLS, XLSX, CSV, JPG, PNG and TXT.
- Existing tender workflow, tender IDs, Supabase register table, authentication,
  revision locking, local storage and JSON backup format are retained.
- Service-worker cache name changed to force the v6.7 app shell to refresh.

IMPORTANT: FIRST-TIME STORAGE SETUP
1. Keep the existing live deployment and all JSON backups unchanged.
2. Open the existing Supabase project used by the Tender Register.
3. Open SQL Editor and run `file-storage-setup.sql` from this ZIP ONCE.
   This creates the private storage bucket, metadata table and owner-only RLS
   policies. It does not alter or migrate existing tender data.
4. Confirm public sign-ups remain disabled and keep using the existing owner
   account. Do not add public/anonymous access policies.
5. In Cloudflare > Workers & Pages > tender-register-private, create a new
   production deployment by uploading this ZIP as-is.
6. Open the app and sign in through Cloud Portal using the existing Supabase URL,
   publishable/anon key and owner login.
7. Open Documents > Secure Tender File Library.
8. Select a test tender and upload a harmless sample PDF.
9. Confirm it appears in the file list, open/download it, then test delete if
   appropriate. Use a test document before uploading official tender records.
10. Test existing cloud sync and create a JSON cloud backup as usual.

DATA SAFETY
- This ZIP does not contain tender records, Supabase credentials or passwords.
- Do not run `supabase-schema.sql` again on an existing project; the existing
  v2 schema remains in use.
- Do not use a service_role key in the browser.
- Do not clear browser storage or uninstall the existing PWA as part of this
  deployment.
- The existing JSON backup contains tender records and metadata, but actual
  uploaded file binaries are stored separately in Supabase Storage. A JSON
  backup alone does NOT back up the file contents. Keep separate copies of
  important source documents and plan a separate Storage export/backup.
- File metadata is in `public.tender_documents`; actual files are in the
  private `tender-files` bucket. Both must be retained for file recovery.
- Do not change or delete the storage bucket or table after uploading files.

SECURITY
- Storage bucket is private, not public.
- Upload/list/delete require an authenticated owner session.
- Row Level Security restricts metadata to the authenticated user.
- Storage object policies restrict each object to the authenticated user's
  first path segment.
- Downloads use a signed URL valid for five minutes.
- File size is capped at 25 MB and extension is checked in the interface;
  the bucket also enforces size and allowed MIME types.

ARCHITECTURE NOTE
The current application uses Cloudflare Pages for hosting and Supabase Auth,
PostgreSQL and Storage. The file upload calls use the authenticated Supabase
client directly, protected by Supabase RLS and Storage policies. A separate
Cloudflare Worker proxy is not required for this private authenticated upload
flow; it can be introduced later for additional server-side integrations
without changing the existing tender data model.

ROLLBACK
If the v6 interface has an issue, redeploy the previous v5 ZIP in Cloudflare.
Do not drop the `tender_documents` table or `tender-files` bucket during rollback;
they contain any files uploaded after v6 deployment.


PROCUREMENT INTELLIGENCE CONSOLIDATED RELEASE (v7.0)
---------------------------------------------------
This release adds a Procurement Intelligence workspace using the existing Tender Register data model.
It includes consolidated KPIs, FY-filtered item-wise order reporting, delivery monitoring, bidder/vendor participation summaries, date-driven alerts, a non-destructive data-integrity snapshot, CSV export and print.

No Supabase schema migration is required for this additive workspace. Existing authentication, cloud persistence, backup/restore, EMD/PBG registers, Contract Orders, reports, bidder participation, calendar, action centre and audit history remain in the original app.

IMPORTANT DEPLOYMENT SAFETY
1. Keep your current Cloudflare deployment unchanged as rollback.
2. Deploy this ZIP to the existing Cloudflare Pages project only after keeping a fresh computer JSON backup.
3. Sign in through your existing private cloud portal. Do not use Restore Current Data Seed.
4. After sign-in, verify tender count and a few known records, EMD/PBG registers, item-wise orders and cloud backup/restore.
5. The ZIP does not contain your private backup or credentials. Restore your 18/11/2026 computer backup only if the live cloud data is not already current; do not upload it over newer cloud data.

LIMITATIONS / HONEST TEST STATUS
- The new intelligence page is local, rule-based analytics; it does not call an external AI service.
- Delivery and PBG alerts depend on dates/statuses entered in existing records. Missing dates are not inferred.
- Vendor intelligence is descriptive participation data, not a validated vendor score or procurement recommendation.
- The new intelligence module passed a JavaScript syntax check; ZIP integrity and backup JSON structure were checked. A complete syntax/regression audit of every legacy script and full browser, Android, Supabase sign-in, cloud sync, printing and real-world workflow tests have not been completed in this environment.


Version 7.0.9 dashboard print refinement: Procurement Estimate section adapts to the selected status filter and avoids repeating the Active estimate when Active is already selected. Data records and storage logic are unchanged.


CLOUD BACKUP MANAGER — LATEST 20 RETENTION
-----------------------------------------
- The Cloud Portal now lists the 20 most recent saved cloud backups, newest first.
- Select any listed backup and choose "Load Selected Backup" to restore it to the current browser. This does not change the live cloud register.
- "Load Cloud Register" continues to load the current live cloud register.
- After checking a selected historical backup, use "Upload Current Register" only if you deliberately want to replace the live cloud register. The app creates a safety backup before replacement.
- Run cloud-backup-retention-migration.sql ONCE in the existing Supabase project's SQL Editor before using this feature. It adds owner-only delete permission, creates a backup-history index, removes existing backups older than the newest 20 per owner, and updates the backup RPC to enforce the 20-backup limit on every new backup.
- The migration does not delete or modify the live tender_register_state row, local browser backups, downloaded JSON files, tender documents or Supabase Storage files.
- The migration is additive and is intended for the existing v2 Supabase schema. Do not rerun supabase-schema.sql on an existing project.
