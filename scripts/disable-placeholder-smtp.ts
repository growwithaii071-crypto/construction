/**
 * One-shot: deactivate placeholder SMTP rows (smtp.example.com) that break OTP.
 *   npx tsx scripts/disable-placeholder-smtp.ts
 */
import prisma from "../src/lib/prisma";
import { isUsableSmtpHost } from "../src/lib/email";

async function main() {
  const rows = await prisma.smtpSettings.findMany();
  let disabled = 0;
  for (const row of rows) {
    if (!isUsableSmtpHost(row.host) && row.isActive) {
      await prisma.smtpSettings.update({
        where: { id: row.id },
        data: { isActive: false },
      });
      console.log(`Disabled placeholder SMTP: ${row.host} (${row.id})`);
      disabled += 1;
    }
  }
  console.log(disabled === 0 ? "No placeholder SMTP rows were active." : `Done. Disabled ${disabled}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
