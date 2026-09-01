CREATE TABLE `applicationHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`status` enum('received','screening','interview','offer','hired','rejected','withdrawn') NOT NULL,
	`note` text NOT NULL,
	`changedByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `applicationHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`candidateId` int NOT NULL,
	`status` enum('received','screening','interview','offer','hired','rejected','withdrawn') NOT NULL DEFAULT 'received',
	`currentStage` varchar(100) NOT NULL DEFAULT 'Recebida',
	`resumeKey` varchar(500) NOT NULL,
	`resumeOriginalName` varchar(180) NOT NULL,
	`resumeMimeType` varchar(150) NOT NULL,
	`resumeSize` int NOT NULL,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`),
	CONSTRAINT `applications_job_candidate_unique` UNIQUE(`jobId`,`candidateId`)
);
--> statement-breakpoint
CREATE TABLE `candidates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fullName` varchar(180) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(40) NOT NULL,
	`city` varchar(100) NOT NULL,
	`state` varchar(100) NOT NULL,
	`professionalArea` varchar(120) NOT NULL,
	`yearsExperience` int NOT NULL,
	`skills` text NOT NULL,
	`portfolioUrl` varchar(500),
	`linkedinUrl` varchar(500),
	`availability` varchar(120) NOT NULL,
	`education` text,
	`courses` text,
	`presentation` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `candidates_id` PRIMARY KEY(`id`),
	CONSTRAINT `candidates_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(190) NOT NULL,
	`title` varchar(160) NOT NULL,
	`department` varchar(100) NOT NULL,
	`location` varchar(120) NOT NULL,
	`workplaceType` enum('remote','hybrid','onsite') NOT NULL,
	`employmentType` enum('full_time','contract','internship','freelance') NOT NULL,
	`level` varchar(60) NOT NULL,
	`salaryRange` varchar(100),
	`description` text NOT NULL,
	`requirements` text NOT NULL,
	`benefits` text,
	`status` enum('draft','published','paused','closed') NOT NULL DEFAULT 'draft',
	`publishedAt` datetime,
	`closedAt` datetime,
	`createdByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobs_id` PRIMARY KEY(`id`),
	CONSTRAINT `jobs_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `platformSettings` (
	`id` int NOT NULL,
	`companyName` varchar(120) NOT NULL,
	`tagline` varchar(240) NOT NULL,
	`about` text,
	`website` varchar(500),
	`contactEmail` varchar(320),
	`contactPhone` varchar(40),
	`address` varchar(320),
	`privacyUrl` varchar(500),
	`applicationNotificationsEnabled` boolean NOT NULL DEFAULT true,
	`updatedByUserId` int NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `platformSettings_id` PRIMARY KEY(`id`)
);
