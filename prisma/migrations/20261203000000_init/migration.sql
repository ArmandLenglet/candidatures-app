CREATE TYPE "Stage" AS ENUM ('A_EXAMINER','SELECTIONNEE','A_PREPARER','ENVOYEE','ENTRETIEN','REFUSEE','OFFRE_RECUE','ARCHIVEE');
CREATE TYPE "EmailStatus" AS ENUM ('VERIFIED','SUGGESTED','MANUAL');

CREATE TABLE "Profile" (
  "id" INTEGER NOT NULL DEFAULT 1,
  "fullName" TEXT NOT NULL DEFAULT '',
  "email" TEXT NOT NULL DEFAULT '',
  "phone" TEXT NOT NULL DEFAULT '',
  "linkedinUrl" TEXT NOT NULL DEFAULT '',
  "cvText" TEXT NOT NULL DEFAULT '',
  "cvFilePath" TEXT,
  "source" TEXT NOT NULL DEFAULT 'manuel',
  "analysis" JSONB,
  "analysisValidated" BOOLEAN NOT NULL DEFAULT false,
  "targetRoles" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "locations" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Company" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "website" TEXT,
  "careersUrl" TEXT,
  "location" TEXT,
  "sector" TEXT,
  "source" TEXT NOT NULL DEFAULT 'manuel',
  "isDemo" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Job" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "companyName" TEXT NOT NULL,
  "companyId" TEXT,
  "location" TEXT,
  "remote" BOOLEAN NOT NULL DEFAULT false,
  "contract" TEXT,
  "experience" TEXT,
  "description" TEXT NOT NULL DEFAULT '',
  "url" TEXT,
  "source" TEXT NOT NULL DEFAULT 'manuel',
  "publishedAt" TIMESTAMP(3),
  "collectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "status" TEXT NOT NULL DEFAULT 'sauvegardee',
  "isDemo" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Job_source_url_key" ON "Job"("source","url");

CREATE TABLE "Application" (
  "id" TEXT NOT NULL,
  "jobId" TEXT NOT NULL,
  "stage" "Stage" NOT NULL DEFAULT 'A_EXAMINER',
  "sentAt" TIMESTAMP(3),
  "channel" TEXT,
  "notes" TEXT NOT NULL DEFAULT '',
  "nextAction" TEXT,
  "followUpAt" TIMESTAMP(3),
  "interviewAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Application_jobId_key" ON "Application"("jobId");

CREATE TABLE "Contact" (
  "id" TEXT NOT NULL,
  "companyId" TEXT,
  "applicationId" TEXT,
  "name" TEXT NOT NULL,
  "role" TEXT,
  "email" TEXT,
  "emailStatus" "EmailStatus" NOT NULL DEFAULT 'MANUAL',
  "emailSource" TEXT,
  CONSTRAINT "Contact_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Letter" (
  "id" TEXT NOT NULL,
  "jobId" TEXT NOT NULL,
  "tone" TEXT NOT NULL DEFAULT 'professionnel',
  "content" TEXT NOT NULL,
  "missing" JSONB,
  "matching" JSONB,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Letter_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FollowUp" (
  "id" TEXT NOT NULL,
  "applicationId" TEXT NOT NULL,
  "draft" TEXT NOT NULL,
  "confirmedSent" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "FollowUp_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Job" ADD CONSTRAINT "Job_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Application" ADD CONSTRAINT "Application_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Letter" ADD CONSTRAINT "Letter_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FollowUp" ADD CONSTRAINT "FollowUp_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;
