import { tickets, articles } from "./starter.js";

export async function seedDatabase(prisma) {
  // Existing workspaces keep all of their original records, including any
  // deleted starter content. Never merge the example queue into live tickets.
  await prisma.$transaction(async (db) => {
    const now = Date.now();
    const ticketMarker = await db.appMetadata.findUnique({ where: { key: "demoTicketsSeeded" } });
    const articleMarker = await db.appMetadata.findUnique({ where: { key: "starterArticlesSeeded" } });
    const fresh = !ticketMarker && !articleMarker && !(await db.ticket.count()) && !(await db.knowledgeArticle.count());
    if (!ticketMarker) {
      if (fresh) {
        for (const { minutesAgo, events, ...ticket } of tickets) {
          const createdAt = new Date(now - minutesAgo * 60_000);
          const history = [{ type: "created", body: "Ticket opened.", author: ticket.requester }, ...events];
          await db.ticket.create({ data: {
            ...ticket, createdAt, updatedAt: createdAt,
            resolvedAt: ticket.status === "Resolved" ? createdAt : null,
            activities: { create: history.map(event => ({ ...event, createdAt })) },
          } });
        }
      }
      await db.appMetadata.create({ data: { key: "demoTicketsSeeded", value: "true" } });
    }
    if (!articleMarker) {
      const originalIds = new Set(["kb-vpn", "kb-password", "kb-monitor", "kb-phishing"]);
      for (const [index, article] of articles.entries()) {
        if (!fresh && !originalIds.has(article.id)) continue;
        await db.knowledgeArticle.upsert({
          where: { id: article.id }, update: {}, create: {
            ...article, steps: JSON.stringify(article.steps), createdAt: new Date(now - index * 1000),
            helpfulCount: fresh ? article.helpfulCount : 0,
          },
        });
      }
      await db.appMetadata.create({ data: { key: "starterArticlesSeeded", value: "true" } });
    }
  }, { timeout: 20000 });
}
