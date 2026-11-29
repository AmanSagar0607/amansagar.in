import "server-only";

export type JobStatus =
  | "Saved"
  | "Verified"
  | "Ready to Apply"
  | "Applied"
  | "HR Contacted"
  | "Recruiter Response"
  | "Interview Scheduled"
  | "Technical Round"
  | "Final Round"
  | "Offer Received"
  | "Rejected"
  | "Withdrawn"
  | "Closed / Expired"
  | string;

export type AdminJob = {
  id: string;
  notionUrl: string;
  company: string;
  companyProfileUrl: string;
  position: string;
  location: string;
  workMode: string;
  salary: string;
  experience: string;
  status: JobStatus;
  appliedDate: string;
  lastUpdate: string;
  nextFollowUp: string;
  jobLink: string;
  jobDescriptionUrl: string;
  source: string;
  notes: string;
};

export type JobsResult = {
  configured: boolean;
  jobs: AdminJob[];
  lastSyncedAt: string | null;
  error?: string;
};

type NotionProperty = {
  type?: string;
  title?: Array<{ plain_text?: string }>;
  rich_text?: Array<{ plain_text?: string }>;
  select?: { name?: string } | null;
  status?: { name?: string } | null;
  url?: string | null;
  date?: { start?: string | null } | null;
  number?: number | null;
  email?: string | null;
};

type NotionPage = {
  id: string;
  url?: string;
  properties?: Record<string, NotionProperty>;
};

const NOTION_VERSION = "2026-03-11";
const defaultStatusProperty = "Status";

function config() {
  const token = process.env.NOTION_API_KEY;
  const databaseId = process.env.NOTION_DATABASE_ID;
  return token && databaseId ? { token, databaseId } : null;
}

function text(property: NotionProperty | undefined): string {
  if (!property) return "";
  if (property.type === "title")
    return (
      property.title
        ?.map((item) => item.plain_text || "")
        .join("")
        .trim() || ""
    );
  if (property.type === "rich_text")
    return (
      property.rich_text
        ?.map((item) => item.plain_text || "")
        .join("")
        .trim() || ""
    );
  if (property.type === "select") return property.select?.name || "";
  if (property.type === "status") return property.status?.name || "";
  if (property.type === "url") return property.url || "";
  if (property.type === "email") return property.email || "";
  if (property.type === "number" && typeof property.number === "number")
    return String(property.number);
  if (property.type === "date") return property.date?.start || "";
  return "";
}

function property(
  properties: Record<string, NotionProperty>,
  ...names: string[]
) {
  const entry = Object.entries(properties).find(([key]) =>
    names.some((name) => key.toLowerCase() === name.toLowerCase()),
  );
  return entry?.[1];
}

function normalizeStatus(value: string) {
  if (value === "To apply") return "Ready to Apply";
  if (value === "Offer") return "Offer Received";
  if (value === "No Answer") return "Recruiter Response";
  return value;
}

function mapPage(page: NotionPage): AdminJob {
  const properties = page.properties || {};
  const title = Object.values(properties).find((item) => item.type === "title");
  return {
    id: page.id,
    notionUrl:
      page.url || `https://www.notion.so/${page.id.replaceAll("-", "")}`,
    company: text(
      property(
        properties,
        "Company",
        "Company Name",
        "Organisation",
        "Organization",
      ),
    ),
    companyProfileUrl: text(
      property(
        properties,
        "Company Profile URL",
        "Company Profile",
        "Company URL",
        "Company Website",
        "LinkedIn Company",
      ),
    ),
    position:
      text(property(properties, "Position", "Role", "Job Title", "Title")) ||
      text(title),
    location: text(property(properties, "Location", "City")),
    workMode: text(property(properties, "Work Mode", "Work Type", "Mode")),
    salary: text(property(properties, "Salary", "Compensation", "CTC")),
    experience: text(property(properties, "Experience", "Experience Required")),
    status: normalizeStatus(
      text(
        property(
          properties,
          process.env.NOTION_STATUS_PROPERTY || defaultStatusProperty,
          "Status",
          "Stage",
        ),
      ) || "Saved",
    ),
    appliedDate: text(
      property(properties, "Applied Date", "Application Date", "Date Applied"),
    ),
    lastUpdate: text(
      property(properties, "Last Update", "Updated", "Last Contact"),
    ),
    nextFollowUp: text(
      property(
        properties,
        "Next Follow-up",
        "Follow-up",
        "Follow Up",
        "Follow-up Date",
      ),
    ),
    jobLink: text(
      property(properties, "Job Link", "Job URL", "Application URL", "Link"),
    ),
    jobDescriptionUrl: text(
      property(
        properties,
        "Job Description URL",
        "Description URL",
        "Job Description Link",
      ),
    ),
    source: text(property(properties, "Source", "Platform", "Added By")),
    notes: text(
      property(
        properties,
        "Notes",
        "Description",
        "Job Description",
        "Match Notes",
      ),
    ),
  };
}

async function notionRequest<T>(url: string, init: RequestInit): Promise<T> {
  const settings = config();
  if (!settings)
    throw new Error(
      "Notion is not configured. Add NOTION_API_KEY and NOTION_DATABASE_ID.",
    );
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${settings.token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  if (!response.ok)
    throw new Error(`Notion request failed (${response.status}).`);
  return (await response.json()) as T;
}

export async function listNotionJobs(): Promise<JobsResult> {
  const settings = config();
  if (!settings) return { configured: false, jobs: [], lastSyncedAt: null };
  try {
    const data = await notionRequest<{ results?: NotionPage[] }>(
      `https://api.notion.com/v1/data_sources/${encodeURIComponent(settings.databaseId)}/query`,
      {
        method: "POST",
        body: JSON.stringify({
          page_size: 100,
          sorts: [{ timestamp: "last_edited_time", direction: "descending" }],
        }),
      },
    );
    return {
      configured: true,
      jobs: (data.results || []).map(mapPage),
      lastSyncedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      configured: true,
      jobs: [],
      lastSyncedAt: null,
      error: error instanceof Error ? error.message : "Unable to sync Notion.",
    };
  }
}

export async function updateNotionJobStatus(id: string, status: string) {
  if (!/^[0-9a-f-]{32,36}$/i.test(id) || !status.trim() || status.length > 80)
    throw new Error("Invalid job status update.");
  return notionRequest(
    `https://api.notion.com/v1/pages/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        properties: {
          [process.env.NOTION_STATUS_PROPERTY || defaultStatusProperty]: {
            select: { name: status.trim() },
          },
        },
      }),
    },
  );
}
