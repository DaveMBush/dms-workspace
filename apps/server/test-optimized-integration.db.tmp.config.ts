import { defineConfig, env } from 'prisma/config';
export default defineConfig({
  schema: '/home/dave/code/dms-workspace-issue-1576/prisma/schema.prisma',
  migrations: { path: '/home/dave/code/dms-workspace-issue-1576/prisma/migrations' },
  datasource: { url: env('DATABASE_URL') },
});