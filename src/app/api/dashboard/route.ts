import { handler, json } from '@/lib/http';
import { prisma } from '@/lib/db';
import { followUpStatus, ACTIVE_STAGES } from '@/lib/followups';

export const GET = handler(async () => {
  const [savedJobs, apps] = await Promise.all([prisma.job.count({ where: { status: { not: 'ecartee' } } }), prisma.application.findMany({ include: { job: true } })]);
  const now = new Date();
  const active = apps.filter(a => ACTIVE_STAGES.includes(a.stage));
  const withStatus = apps.filter(a => ACTIVE_STAGES.includes(a.stage)).map(a => ({ a, due: followUpStatus(a.followUpAt, now) }));
  const slim = (a: (typeof apps)[number]) => ({ id: a.id, jobId: a.jobId, title: a.job.title, company: a.job.companyName, stage: a.stage, followUpAt: a.followUpAt, interviewAt: a.interviewAt, isDemo: a.job.isDemo });
  return json({
    savedJobs, activeApplications: active.length,
    upcomingInterviews: apps.filter(a => a.interviewAt && a.interviewAt >= now).sort((x, y) => +x.interviewAt! - +y.interviewAt!).map(slim),
    overdue: withStatus.filter(x => x.due === 'retard').map(x => slim(x.a)),
    dueToday: withStatus.filter(x => x.due === 'aujourdhui').map(x => slim(x.a)),
    calendar: apps.flatMap(a => [a.interviewAt && { date: a.interviewAt, type: 'entretien', ...slim(a) }, a.followUpAt && { date: a.followUpAt, type: 'relance', ...slim(a) }].filter(Boolean)),
  });
});
