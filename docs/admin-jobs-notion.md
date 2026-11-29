# Admin jobs workspace

The jobs workspace is available only at `/admin/jobs` behind the existing Supabase admin session. It is not linked from public navigation and the API at `/api/admin/jobs` verifies the same admin session before reading or updating anything.

The UI reuses the repository's existing shadcn/Radix primitives and follows the application-management patterns from the MIT-licensed [JobSync](https://github.com/Gsync/jobsync) project. The repository is not embedded as a second application because its Next.js 16, Prisma, and authentication stack would conflict with this site's existing Next.js 15 and Supabase CMS architecture.

## Notion configuration

Add these server-only environment variables to the local and Vercel environments:

```text
NOTION_API_KEY=secret_or_ntn_token
NOTION_DATABASE_ID=your_database_or_data_source_id
# Optional; defaults to Status
NOTION_STATUS_PROPERTY=Status
```

Create an internal Notion connection, share the job database with that connection, and grant it read content capability. Status updates also require update content capability. The workspace maps common property names such as `Company`, `Position`, `Location`, `Work Mode`, `Salary`, `Experience`, `Status`, `Applied Date`, `Next Follow-up`, `Job Link`, `Source`, and `Notes`; names are matched case-insensitively.

The page is initially read from Notion, and the status selector writes back to the configured Notion status property. Notion remains the source of truth. If the environment variables are absent, the private page renders a configuration state instead of mock or invented jobs.
