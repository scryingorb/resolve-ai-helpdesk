# Resolve

**A support workspace for IT teams.**

Resolve brings ticket queues, conversations, troubleshooting guides, and workload reports into one responsive interface. The redesigned workspace keeps a technician's next action visible without losing the context of a support request.

[View the case study](https://scryingorb.dev/resolve/) · [Try the interactive demo](https://scryingorb.dev/resolve/demo/) · [Design presentation](https://scryingorb.dev/resolve/presentation/)

![Resolve's implemented desktop inbox, showing the navigation, ticket queue, selected conversation, suggested next step, and reply editor](https://scryingorb.dev/assets/resolve-home.webp)

## The workspace

| Area | What it does |
| --- | --- |
| **Inbox** | Search, sort, and filter tickets by status, category, priority, and assignment. |
| **Ticket workspace** | Review a request, claim or assign it, update its details, and move it through New, In Progress, Waiting, or Resolved. |
| **Conversation** | Compose customer replies or internal notes separately, keep unfinished drafts, and track changes in the activity timeline. |
| **Knowledge base** | Search, create, edit, rate, and delete troubleshooting guides. Open a related guide without leaving the ticket. |
| **Reports** | See current ticket counts, workload by technician, and categories or priorities that link back to the relevant queue. |
| **Preferences** | Adjust local display settings and use the responsive desktop or mobile layout. |

On a fresh installation, Resolve starts with 16 example tickets and six starter articles. Its development server stores tickets, articles, and history in SQLite; the public browser demo uses separate sample data and does not connect to your local database.

## Design

The original interface placed summary counts and a submission form above the support request. The redesign prioritizes the queue and the selected conversation.

- A three-column desktop workspace makes the next action easier to find.
- Distinct reply and internal-note states make intended visibility clear.
- Status and priority use labels and visual indicators, not color alone.
- The mobile layout keeps ticket detail and troubleshooting accessible.

![Resolve's implemented mobile ticket conversation](https://scryingorb.dev/assets/resolve-phone.webp)

The complete design story includes the original interface, redesigned workflows, mobile views, visual system, and design walkthrough. See the [portfolio presentation](https://scryingorb.dev/resolve/presentation/) or open **Design story** inside the local application.

## Technology

React · Vite · Node.js · Express · Prisma · SQLite

## Run locally

**Requirements:** Git and Node.js 22.12+ (or Node.js 20.19+ on the 20.x line).

Clone the repository and open it in a terminal:

```bash
git clone https://github.com/scryingorb/resolve-ai-helpdesk.git
cd resolve-ai-helpdesk
npm ci
npm run install:all
npm run dev
```

On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution is restricted.

- **App:** http://127.0.0.1:5173
- **API:** http://127.0.0.1:3001

The first development startup generates the database client and prepares the local database. No external service or API key is required for the default ticket suggestions.

### Configuration

Optional server settings are documented in [server/.env.example](server/.env.example). Copy it to `server/.env` only if you need to customize the database, port, or remote suggestion provider. Keep the provider key blank for local-only behavior; enabling a remote provider can send ticket text to that provider. Never commit credentials or the local database. Restart after configuration changes.

### Updating an existing installation

Stop the app with **Ctrl+C**, back up the existing database, and preserve `server/.env` if present. Update the source to the latest `main` and run the installation/startup commands above.

Database setup is additive and repeatable. It preserves existing tickets, article edits, IDs, and timestamps; legacy Open tickets become New, with an explicitly labeled import event. Repeated setup does not re-add deleted starter articles. Previously browser-saved articles are imported when the app opens at its old browser address; the old copy is retained. Do not run reset or data-loss commands to upgrade.

## Verification

```bash
npm test
npm run build
```

The 13 automated tests cover ticket creation and assignment, status transitions, atomic reply outcomes, separate comments, article editing and helpful votes, database upgrades, repeated setup, reconnect persistence, malformed requests, and provider failure fallback. Tests use disposable databases.

## Project structure

```text
client/           Responsive React workspace
  src/            Inbox, ticket detail, composer, guides, reports
  public/story/   Interactive design story and visual assets
server/           Express API and application logic
  prisma/         SQLite schema, additive setup and sample data
  tests/          API and persistence tests
```

## Project scope

Resolve is a functional local prototype, not an enterprise-hosted ticketing service. Technician names are labels rather than authenticated accounts; enforced roles, private-note access controls, and external message delivery are not implemented. The workspace records replies and notes but does not send them to recipients. Keep the server on a trusted local network, do not expose it directly to the public internet, and use sample data for demonstrations.

---

Designed and developed by [William Stinson](https://scryingorb.dev/).
