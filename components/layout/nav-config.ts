import {
  LayoutDashboard,
  Building2,
  Briefcase,
  Handshake,
  Users,
  Megaphone,
  ClipboardCheck,
  Link2,
  Contact,
  ShieldCheck,
  GitPullRequest,
  UserCog,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavSubItem {
  id: string;
  label: string;
  href: string;
  description: string;
}

export interface AdminNavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
  children?: AdminNavSubItem[];
}

export interface AdminNavGroup {
  id: string;
  label: string;
  placement: "main" | "footer";
  items: AdminNavItem[];
}

export interface SearchableAdminNavEntry {
  id: string;
  label: string;
  parentLabel?: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    id: "command",
    label: "Command",
    placement: "main",
    items: [
      {
        id: "overview",
        label: "Overview",
        href: "/overview",
        icon: LayoutDashboard,
        description: "Executive metrics and platform growth",
      },
    ],
  },
  {
    id: "entities",
    label: "Entities",
    placement: "main",
    items: [
      {
        id: "organizations",
        label: "Organizations",
        href: "/organizations",
        icon: Building2,
        description: "Corporate entities and verification controls",
      },
      {
        id: "clients",
        label: "Clients",
        href: "/clients",
        icon: Briefcase,
        description: "Client signatory accounts and memberships",
      },
      {
        id: "partners",
        label: "Partners",
        href: "/partners",
        icon: Handshake,
        description: "BRDGR and BYOP partner directory and vetting",
      },
      {
        id: "users",
        label: "Users",
        href: "/users",
        icon: Users,
        description: "Global cross-role platform accounts",
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    placement: "main",
    items: [
      {
        id: "campaigns",
        label: "Campaigns",
        href: "/campaigns",
        icon: Megaphone,
        description: "Campaign pipeline, matchmaking, and 360 telemetry",
        children: [
          {
            id: "campaigns-queue",
            label: "Campaign Queue",
            href: "/campaigns",
            description: "Campaign submissions, review decisions, and matchmaking",
          },
          {
            id: "campaigns-overview",
            label: "360 Overview",
            href: "/campaigns/overview",
            description: "Macro campaign telemetry and ecosystem performance",
          },
        ],
      },
      {
        id: "daily-tasks",
        label: "Daily Tasks",
        href: "/daily-tasks/queue",
        icon: ClipboardCheck,
        description: "Task approvals, publishing, verification, and dispatch",
        children: [
          {
            id: "daily-tasks-queue",
            label: "Approval Queue",
            href: "/daily-tasks/queue",
            description: "Client task review, criteria revisions, and publishing",
          },
          {
            id: "daily-tasks-verification",
            label: "Verification Queue",
            href: "/daily-tasks/verification",
            description: "Partner social post URL and evidence verification",
          },
          {
            id: "daily-tasks-notifications",
            label: "Email Dispatch",
            href: "/daily-tasks/notifications",
            description: "Partner assignment emails and failed-delivery retries",
          },
          {
            id: "daily-tasks-audit",
            label: "Audit Log",
            href: "/daily-tasks/audit",
            description: "Chronological client, reviewer, partner, and system log",
          },
        ],
      },
      {
        id: "byop",
        label: "BYOP & Invites",
        href: "/byop/relationships",
        icon: Link2,
        description: "Client-partner BYOP bindings and invite codes",
        children: [
          {
            id: "byop-relationships",
            label: "Relationships",
            href: "/byop/relationships",
            description: "Client-partner BYOP bindings, analytics, and revocations",
          },
          {
            id: "byop-invites",
            label: "Invite Codes",
            href: "/byop/invites",
            description: "Invite code ledger, new invites, and expired cleanup",
          },
        ],
      },
      {
        id: "directory-leads",
        label: "Directory & Leads",
        href: "/directory",
        icon: Contact,
        description: "CRM directory contacts, waitlist, and demo requests",
        children: [
          {
            id: "crm-directory",
            label: "CRM Directory",
            href: "/directory",
            description: "External CRM contacts, create/edit, and CSV export",
          },
          {
            id: "waitlist",
            label: "Waitlist",
            href: "/waitlist",
            description: "Inbound product waitlist signups",
          },
          {
            id: "demo-requests",
            label: "Demo Requests",
            href: "/demo-requests",
            description: "Inbound scheduled product demo inquiries",
          },
        ],
      },
    ],
  },
  {
    id: "governance",
    label: "Governance",
    placement: "main",
    items: [
      {
        id: "kyc",
        label: "KYC Vault",
        href: "/kyc/organizations",
        icon: ShieldCheck,
        description: "Organization and partner identity verification",
        children: [
          {
            id: "kyc-organizations",
            label: "Organization KYC",
            href: "/kyc/organizations",
            description: "Corporate incorporation documents and compliance review",
          },
          {
            id: "kyc-partners",
            label: "Partner KYC",
            href: "/kyc/partners",
            description: "Individual partner identity verification and reminders",
          },
        ],
      },
      {
        id: "pending-changes",
        label: "Pending Changes",
        href: "/pending-changes",
        icon: GitPullRequest,
        description: "Maker-checker dual-control approval queue",
      },
    ],
  },
  {
    id: "system",
    label: "System",
    placement: "footer",
    items: [
      {
        id: "staff",
        label: "Staff",
        href: "/staff",
        icon: UserCog,
        description: "Internal admin staff and database seed history",
        children: [
          {
            id: "staff-directory",
            label: "Admin Directory",
            href: "/staff",
            description: "Internal admin staff accounts and role provisioning",
          },
          {
            id: "staff-seed-history",
            label: "Seed History",
            href: "/staff/seed-history",
            description: "Super-admin database seed execution audit log",
          },
        ],
      },
      {
        id: "settings",
        label: "Settings",
        href: "/settings",
        icon: Settings,
        description: "Admin profile, appearance theme, and security",
      },
    ],
  },
];

export const ALL_ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap(
  (g) => g.items
);

export const ALL_SEARCHABLE_NAV_ENTRIES: SearchableAdminNavEntry[] =
  ALL_ADMIN_NAV_ITEMS.flatMap((item) => {
    if (!item.children || item.children.length === 0) {
      return [
        {
          id: item.id,
          label: item.label,
          href: item.href,
          icon: item.icon,
          description: item.description,
        },
      ];
    }

    return item.children.map((sub) => ({
      id: sub.id,
      label: sub.label,
      parentLabel: item.label,
      href: sub.href,
      icon: item.icon,
      description: sub.description,
    }));
  });

function matchesPrefix(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Checks whether a child link inside a dropdown is active, giving precedence
 * to more-specific sibling routes (e.g. `/campaigns/overview` over `/campaigns`).
 */
export function isSubNavItemActive(
  pathname: string,
  subItem: AdminNavSubItem,
  siblings: AdminNavSubItem[]
): boolean {
  if (pathname === subItem.href) return true;
  if (!pathname.startsWith(`${subItem.href}/`)) return false;

  const hasMoreSpecificMatch = siblings.some(
    (other) =>
      other.id !== subItem.id &&
      other.href.length > subItem.href.length &&
      matchesPrefix(pathname, other.href)
  );

  return !hasMoreSpecificMatch;
}

/**
 * Checks whether a top-level nav item (or any of its dropdown children) is active.
 */
export function isNavItemActive(
  pathname: string,
  item: AdminNavItem
): boolean {
  if (item.children && item.children.length > 0) {
    return item.children.some((sub) => matchesPrefix(pathname, sub.href));
  }
  return matchesPrefix(pathname, item.href);
}

export interface BreadcrumbSegment {
  label: string;
  href?: string;
}

export function resolveBreadcrumbs(pathname: string): BreadcrumbSegment[] {
  const matchedParent = ALL_ADMIN_NAV_ITEMS.find((item) =>
    isNavItemActive(pathname, item)
  );

  if (!matchedParent) {
    return [{ label: "Console" }];
  }

  // Dropdown parent item
  if (matchedParent.children && matchedParent.children.length > 0) {
    const activeChild = matchedParent.children.find((sub) =>
      isSubNavItemActive(pathname, sub, matchedParent.children ?? [])
    );

    if (!activeChild) {
      return [{ label: matchedParent.label }];
    }

    if (pathname === activeChild.href) {
      return [
        { label: matchedParent.label, href: matchedParent.href },
        { label: activeChild.label },
      ];
    }

    const remainder = pathname
      .slice(activeChild.href.length + 1)
      .split("/")
      .filter(Boolean);

    return [
      { label: matchedParent.label, href: matchedParent.href },
      { label: activeChild.label, href: activeChild.href },
      ...remainder.map((seg) => ({
        label:
          seg.length > 16 ? `${seg.slice(0, 8)}…` : decodeURIComponent(seg),
      })),
    ];
  }

  // Single-page item
  if (pathname === matchedParent.href) {
    return [{ label: matchedParent.label }];
  }

  const remainder = pathname
    .slice(matchedParent.href.length + 1)
    .split("/")
    .filter(Boolean);

  return [
    { label: matchedParent.label, href: matchedParent.href },
    ...remainder.map((seg) => ({
      label: seg.length > 16 ? `${seg.slice(0, 8)}…` : decodeURIComponent(seg),
    })),
  ];
}
