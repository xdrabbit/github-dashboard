// Sample data for Mission Control dashboard
// Replace with real data by running: python3 scripts/build_snapshot.py
const MISSION_DATA = {
  "generated": "2026-04-09T00:00:00+00:00",
  "projectCount": 6,
  "fleet": {
    "name": "Dev Fleet",
    "hosts": [
      { "name": "prod-01", "status": "online", "role": "Primary", "uptime": "45d 12h", "cpu": 23, "memory": 61 },
      { "name": "staging-01", "status": "online", "role": "Staging", "uptime": "12d 8h", "cpu": 8, "memory": 34 },
      { "name": "worker-01", "status": "online", "role": "Worker", "uptime": "45d 12h", "cpu": 67, "memory": 78 },
      { "name": "worker-02", "status": "degraded", "role": "Worker", "uptime": "3d 1h", "cpu": 92, "memory": 88 }
    ]
  },
  "projects": [
    {
      "id": "api-gateway",
      "name": "API Gateway",
      "codename": "SENTINEL",
      "category": "Backend",
      "status": "active",
      "statusColor": "#22c55e",
      "purpose": "Central API gateway handling routing, rate limiting, and authentication for all microservices.",
      "languages": { "Go": 142, "YAML": 18, "Dockerfile": 3, "Shell": 5, "Markdown": 4 },
      "fileCount": 172,
      "branchCount": 4,
      "repoAge": 1672531200,
      "lastActivity": 1744070400,
      "lastActivityHuman": "2h ago",
      "defaultBranch": "main",
      "agents": [
        { "name": "Sarah Chen", "email": "sarah@example.com", "commits": 234, "avatar": "https://gravatar.com/avatar/placeholder1?d=identicon&s=64" },
        { "name": "Marcus Webb", "email": "marcus@example.com", "commits": 89, "avatar": "https://gravatar.com/avatar/placeholder2?d=identicon&s=64" },
        { "name": "Priya Patel", "email": "priya@example.com", "commits": 56, "avatar": "https://gravatar.com/avatar/placeholder3?d=identicon&s=64" }
      ],
      "recentCommits": [
        { "hash": "a3f8c2d1", "message": "feat: add circuit breaker for downstream services", "author": "Sarah Chen", "timestamp": 1744070400, "timeAgo": "2h ago" },
        { "hash": "b7e1d4a9", "message": "fix: connection pool exhaustion under high load", "author": "Marcus Webb", "timestamp": 1744052400, "timeAgo": "7h ago" },
        { "hash": "c9d2f8b3", "message": "perf: optimize JWT validation with caching", "author": "Sarah Chen", "timestamp": 1743984000, "timeAgo": "1d ago" },
        { "hash": "d1a4c7e2", "message": "docs: update API versioning strategy", "author": "Priya Patel", "timestamp": 1743897600, "timeAgo": "2d ago" },
        { "hash": "e5f3b8d6", "message": "feat: add request tracing with OpenTelemetry", "author": "Marcus Webb", "timestamp": 1743811200, "timeAgo": "3d ago" }
      ],
      "nextSteps": [
        "Deploy circuit breaker to staging",
        "Load test with 10k concurrent connections",
        "Update runbook for new tracing"
      ]
    },
    {
      "id": "mobile-app",
      "name": "Mobile App",
      "codename": "COMPASS",
      "category": "Mobile",
      "status": "active",
      "statusColor": "#22c55e",
      "purpose": "Cross-platform mobile application built with React Native for iOS and Android.",
      "languages": { "TypeScript": 310, "JavaScript": 45, "CSS": 22, "JSON": 18, "Shell": 3 },
      "fileCount": 398,
      "branchCount": 7,
      "repoAge": 1680307200,
      "lastActivity": 1744041600,
      "lastActivityHuman": "10h ago",
      "defaultBranch": "main",
      "agents": [
        { "name": "Jordan Rivera", "email": "jordan@example.com", "commits": 312, "avatar": "https://gravatar.com/avatar/placeholder4?d=identicon&s=64" },
        { "name": "Emma Liu", "email": "emma@example.com", "commits": 178, "avatar": "https://gravatar.com/avatar/placeholder5?d=identicon&s=64" },
        { "name": "Alex Kim", "email": "alex@example.com", "commits": 93, "avatar": "https://gravatar.com/avatar/placeholder6?d=identicon&s=64" },
        { "name": "Sarah Chen", "email": "sarah@example.com", "commits": 24, "avatar": "https://gravatar.com/avatar/placeholder1?d=identicon&s=64" }
      ],
      "recentCommits": [
        { "hash": "f2a9b1c4", "message": "feat: biometric login for iOS and Android", "author": "Jordan Rivera", "timestamp": 1744041600, "timeAgo": "10h ago" },
        { "hash": "a8c3d5e7", "message": "fix: dark mode contrast on profile screen", "author": "Emma Liu", "timestamp": 1743984000, "timeAgo": "1d ago" },
        { "hash": "b1d7e2f9", "message": "refactor: extract shared hooks into library", "author": "Alex Kim", "timestamp": 1743897600, "timeAgo": "2d ago" },
        { "hash": "c4f8a3b6", "message": "feat: offline mode with local sync queue", "author": "Jordan Rivera", "timestamp": 1743811200, "timeAgo": "3d ago" },
        { "hash": "d9e1c5a2", "message": "test: add e2e tests for auth flow", "author": "Emma Liu", "timestamp": 1743724800, "timeAgo": "4d ago" }
      ],
      "nextSteps": [
        "Submit v2.4 to App Store review",
        "Fix tablet layout regression",
        "Performance audit on Android"
      ]
    },
    {
      "id": "design-system",
      "name": "Design System",
      "codename": "PRISM",
      "category": "Design System",
      "status": "stable",
      "statusColor": "#3b82f6",
      "purpose": "Shared component library and design tokens powering all frontend applications.",
      "languages": { "TypeScript": 520, "CSS": 180, "JavaScript": 45, "Markdown": 120, "JSON": 15 },
      "fileCount": 880,
      "branchCount": 3,
      "repoAge": 1664582400,
      "lastActivity": 1743638400,
      "lastActivityHuman": "5d ago",
      "defaultBranch": "main",
      "agents": [
        { "name": "Emma Liu", "email": "emma@example.com", "commits": 445, "avatar": "https://gravatar.com/avatar/placeholder5?d=identicon&s=64" },
        { "name": "Alex Kim", "email": "alex@example.com", "commits": 198, "avatar": "https://gravatar.com/avatar/placeholder6?d=identicon&s=64" },
        { "name": "Sarah Chen", "email": "sarah@example.com", "commits": 67, "avatar": "https://gravatar.com/avatar/placeholder1?d=identicon&s=64" }
      ],
      "recentCommits": [
        { "hash": "e3a7c9d1", "message": "feat: add DateRangePicker component", "author": "Emma Liu", "timestamp": 1743638400, "timeAgo": "5d ago" },
        { "hash": "f6b2d4e8", "message": "docs: update Storybook for all form components", "author": "Alex Kim", "timestamp": 1743552000, "timeAgo": "6d ago" },
        { "hash": "a1c8e5f3", "message": "fix: button focus ring in Safari", "author": "Emma Liu", "timestamp": 1743465600, "timeAgo": "1w ago" },
        { "hash": "b4d9f7a2", "message": "feat: dark mode tokens for all components", "author": "Emma Liu", "timestamp": 1743379200, "timeAgo": "1w ago" }
      ],
      "nextSteps": [
        "Release v3.2.0 with new form components",
        "Migrate remaining apps to new tokens",
        "Accessibility audit for WCAG 2.2"
      ]
    },
    {
      "id": "analytics-pipeline",
      "name": "Analytics Pipeline",
      "codename": "MERIDIAN",
      "category": "Data",
      "status": "active",
      "statusColor": "#22c55e",
      "purpose": "Real-time event processing pipeline using Kafka, Flink, and ClickHouse for product analytics.",
      "languages": { "Python": 210, "SQL": 85, "YAML": 42, "Shell": 15, "Dockerfile": 4 },
      "fileCount": 356,
      "branchCount": 5,
      "repoAge": 1672531200,
      "lastActivity": 1744056000,
      "lastActivityHuman": "4h ago",
      "defaultBranch": "main",
      "agents": [
        { "name": "Priya Patel", "email": "priya@example.com", "commits": 267, "avatar": "https://gravatar.com/avatar/placeholder3?d=identicon&s=64" },
        { "name": "Marcus Webb", "email": "marcus@example.com", "commits": 134, "avatar": "https://gravatar.com/avatar/placeholder2?d=identicon&s=64" }
      ],
      "recentCommits": [
        { "hash": "c7e2a9f4", "message": "feat: add funnel analysis materialized view", "author": "Priya Patel", "timestamp": 1744056000, "timeAgo": "4h ago" },
        { "hash": "d3f5b1c8", "message": "perf: batch inserts for 3x throughput", "author": "Marcus Webb", "timestamp": 1743984000, "timeAgo": "1d ago" },
        { "hash": "e8a4c6d2", "message": "fix: timezone handling in session aggregation", "author": "Priya Patel", "timestamp": 1743897600, "timeAgo": "2d ago" },
        { "hash": "f1b9d7e5", "message": "feat: real-time anomaly detection alerts", "author": "Priya Patel", "timestamp": 1743811200, "timeAgo": "3d ago" }
      ],
      "nextSteps": [
        "Migrate remaining dashboards to ClickHouse",
        "Set up data retention policies",
        "Add schema evolution support"
      ]
    },
    {
      "id": "docs-site",
      "name": "Documentation Site",
      "codename": "ATLAS",
      "category": "Docs",
      "status": "stable",
      "statusColor": "#3b82f6",
      "purpose": "Public-facing documentation site built with Next.js and MDX for all product docs.",
      "languages": { "TypeScript": 85, "Markdown": 340, "CSS": 28, "JavaScript": 12, "JSON": 8 },
      "fileCount": 473,
      "branchCount": 2,
      "repoAge": 1677628800,
      "lastActivity": 1743465600,
      "lastActivityHuman": "1w ago",
      "defaultBranch": "main",
      "agents": [
        { "name": "Alex Kim", "email": "alex@example.com", "commits": 189, "avatar": "https://gravatar.com/avatar/placeholder6?d=identicon&s=64" },
        { "name": "Jordan Rivera", "email": "jordan@example.com", "commits": 45, "avatar": "https://gravatar.com/avatar/placeholder4?d=identicon&s=64" },
        { "name": "Priya Patel", "email": "priya@example.com", "commits": 38, "avatar": "https://gravatar.com/avatar/placeholder3?d=identicon&s=64" }
      ],
      "recentCommits": [
        { "hash": "a5c1d8e3", "message": "docs: add API rate limiting guide", "author": "Alex Kim", "timestamp": 1743465600, "timeAgo": "1w ago" },
        { "hash": "b2e7f4a9", "message": "feat: add search with Algolia DocSearch", "author": "Jordan Rivera", "timestamp": 1743379200, "timeAgo": "1w ago" },
        { "hash": "c8f3a6b1", "message": "docs: update authentication quickstart", "author": "Alex Kim", "timestamp": 1743292800, "timeAgo": "2w ago" },
        { "hash": "d4a9c2e7", "message": "fix: broken links in SDK reference", "author": "Priya Patel", "timestamp": 1743206400, "timeAgo": "2w ago" }
      ],
      "nextSteps": [
        "Add interactive code examples",
        "Write migration guide for v3",
        "Improve search ranking"
      ]
    },
    {
      "id": "auth-service",
      "name": "Auth Service",
      "codename": "VAULT",
      "category": "Security",
      "status": "stable",
      "statusColor": "#3b82f6",
      "purpose": "Authentication and authorization service supporting OAuth2, SAML, and API key management.",
      "languages": { "Rust": 280, "TOML": 12, "SQL": 45, "Shell": 8, "Dockerfile": 3 },
      "fileCount": 348,
      "branchCount": 3,
      "repoAge": 1659312000,
      "lastActivity": 1743724800,
      "lastActivityHuman": "4d ago",
      "defaultBranch": "main",
      "agents": [
        { "name": "Sarah Chen", "email": "sarah@example.com", "commits": 356, "avatar": "https://gravatar.com/avatar/placeholder1?d=identicon&s=64" },
        { "name": "Marcus Webb", "email": "marcus@example.com", "commits": 142, "avatar": "https://gravatar.com/avatar/placeholder2?d=identicon&s=64" },
        { "name": "Priya Patel", "email": "priya@example.com", "commits": 78, "avatar": "https://gravatar.com/avatar/placeholder3?d=identicon&s=64" },
        { "name": "Jordan Rivera", "email": "jordan@example.com", "commits": 31, "avatar": "https://gravatar.com/avatar/placeholder4?d=identicon&s=64" }
      ],
      "recentCommits": [
        { "hash": "e1f4a7c9", "message": "feat: add passkey (WebAuthn) support", "author": "Sarah Chen", "timestamp": 1743724800, "timeAgo": "4d ago" },
        { "hash": "f7b3d2e5", "message": "security: rotate default token signing keys", "author": "Marcus Webb", "timestamp": 1743638400, "timeAgo": "5d ago" },
        { "hash": "a9c6e8f1", "message": "feat: add API key scoping by resource", "author": "Sarah Chen", "timestamp": 1743552000, "timeAgo": "6d ago" },
        { "hash": "b2d8f3a4", "message": "test: add fuzz testing for token parser", "author": "Priya Patel", "timestamp": 1743465600, "timeAgo": "1w ago" },
        { "hash": "c5e1a9d7", "message": "perf: session lookup via bloom filter", "author": "Sarah Chen", "timestamp": 1743379200, "timeAgo": "1w ago" }
      ],
      "nextSteps": [
        "Complete SOC 2 compliance checklist",
        "Add SAML IdP-initiated SSO",
        "Pen test for passkey implementation"
      ]
    }
  ]
};
