CREATE TABLE `adminLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`adminId` int NOT NULL,
	`action` varchar(100) NOT NULL,
	`targetUserId` int,
	`details` json,
	`ipAddress` varchar(50),
	`userAgent` text,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `adminLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `apiCallLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`gameType` enum('30s','1min','3min','5min'),
	`endpoint` varchar(255),
	`responseTimeMs` int,
	`statusCode` int,
	`success` boolean,
	`errorMessage` text,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `apiCallLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gameHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`period` varchar(20) NOT NULL,
	`gameType` enum('30s','1min','3min','5min') NOT NULL,
	`resultNumber` int,
	`resultColor` enum('green','red','violet'),
	`resultSize` enum('small','big'),
	`timestamp` timestamp,
	`fetchedAt` timestamp DEFAULT (now()),
	`source` varchar(100),
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `gameHistory_id` PRIMARY KEY(`id`),
	CONSTRAINT `periodGameIdx` UNIQUE(`period`,`gameType`)
);
--> statement-breakpoint
CREATE TABLE `globalPredictions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`period` varchar(20) NOT NULL,
	`gameType` enum('30s','1min','3min','5min') NOT NULL,
	`modelUsed` enum('model_1','model_2') NOT NULL,
	`predictedColor` enum('green','red','violet'),
	`colorConfidence` decimal(5,2),
	`colorProbabilities` json,
	`predictedSize` enum('small','big'),
	`sizeConfidence` decimal(5,2),
	`sizeProbabilities` json,
	`predictedNumber` int,
	`numberConfidence` decimal(5,2),
	`overallConfidence` decimal(5,2),
	`analysisData` json,
	`resultColor` enum('green','red','violet'),
	`resultSize` enum('small','big'),
	`resultNumber` int,
	`colorOutcome` enum('correct','incorrect','pending') DEFAULT 'pending',
	`sizeOutcome` enum('correct','incorrect','pending') DEFAULT 'pending',
	`colorPoints` decimal(3,1) DEFAULT '0',
	`sizePoints` decimal(3,1) DEFAULT '0',
	`createdAt` timestamp DEFAULT (now()),
	`resultUpdatedAt` timestamp,
	CONSTRAINT `globalPredictions_id` PRIMARY KEY(`id`),
	CONSTRAINT `periodGameModelIdx` UNIQUE(`period`,`gameType`,`modelUsed`)
);
--> statement-breakpoint
CREATE TABLE `modelPerformance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`modelType` enum('model_1','model_2') NOT NULL,
	`gameType` enum('30s','1min','3min','5min') NOT NULL,
	`totalPredictions` int DEFAULT 0,
	`colorTotal` int DEFAULT 0,
	`colorCorrect` int DEFAULT 0,
	`colorIncorrect` int DEFAULT 0,
	`colorAccuracy` decimal(5,2) DEFAULT '0',
	`sizeTotal` int DEFAULT 0,
	`sizeCorrect` int DEFAULT 0,
	`sizeIncorrect` int DEFAULT 0,
	`sizeAccuracy` decimal(5,2) DEFAULT '0',
	`last24hColorAccuracy` decimal(5,2) DEFAULT '0',
	`last24hSizeAccuracy` decimal(5,2) DEFAULT '0',
	`last7dColorAccuracy` decimal(5,2) DEFAULT '0',
	`last7dSizeAccuracy` decimal(5,2) DEFAULT '0',
	`last30dColorAccuracy` decimal(5,2) DEFAULT '0',
	`last30dSizeAccuracy` decimal(5,2) DEFAULT '0',
	`accuracyTrend` json,
	`lastTrainedAt` timestamp,
	`trainingRecordsCount` int DEFAULT 0,
	`modelVersion` varchar(20),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `modelPerformance_id` PRIMARY KEY(`id`),
	CONSTRAINT `modelGameIdx` UNIQUE(`modelType`,`gameType`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` varchar(50) NOT NULL,
	`title` varchar(200),
	`message` text,
	`actionUrl` text,
	`read` boolean DEFAULT false,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `predictionFeedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`predictionId` int NOT NULL,
	`rating` int,
	`feedbackText` text,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `predictionFeedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`uid` varchar(6) NOT NULL,
	`username` varchar(100),
	`email` varchar(320),
	`avatarUrl` text,
	`bio` text,
	`subscriptionStatus` enum('free','premium') DEFAULT 'free',
	`subscriptionPlan` enum('weekly','monthly','yearly','lifetime'),
	`subscriptionStart` timestamp,
	`subscriptionEnd` timestamp,
	`trialUsed` boolean DEFAULT false,
	`preferredModel` enum('model_1','model_2') DEFAULT 'model_1',
	`defaultGameType` enum('30s','1min','3min','5min') DEFAULT '1min',
	`defaultPredictionType` enum('color','size') DEFAULT 'color',
	`theme` enum('dark','light') DEFAULT 'dark',
	`language` varchar(10) DEFAULT 'en',
	`timezone` varchar(50) DEFAULT 'UTC',
	`notificationSettings` json,
	`totalViews` int DEFAULT 0,
	`colorAccuracy` decimal(5,2) DEFAULT '0',
	`sizeAccuracy` decimal(5,2) DEFAULT '0',
	`currentStreak` int DEFAULT 0,
	`bestStreak` int DEFAULT 0,
	`totalPoints` decimal(10,2) DEFAULT '0',
	`isBanned` boolean DEFAULT false,
	`isAdmin` boolean DEFAULT false,
	`lastActive` timestamp,
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `profiles_userId_unique` UNIQUE(`userId`),
	CONSTRAINT `profiles_uid_unique` UNIQUE(`uid`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`planType` enum('weekly','monthly','yearly','lifetime') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`currency` varchar(3) DEFAULT 'BDT',
	`status` enum('pending','active','expired','cancelled','refunded') DEFAULT 'pending',
	`paymentMethod` varchar(50),
	`transactionId` varchar(100),
	`paymentProofUrl` text,
	`paymentNotes` text,
	`adminNotes` text,
	`activatedBy` int,
	`activatedAt` timestamp,
	`rejectedBy` int,
	`rejectedAt` timestamp,
	`rejectionReason` text,
	`startsAt` timestamp,
	`endsAt` timestamp,
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `systemSettings` (
	`key` varchar(100) NOT NULL,
	`value` json,
	`description` text,
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`updatedBy` int,
	CONSTRAINT `systemSettings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `userAchievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`achievementType` varchar(50) NOT NULL,
	`achievementName` varchar(100),
	`achievementDescription` text,
	`achievedAt` timestamp DEFAULT (now()),
	`notified` boolean DEFAULT false,
	CONSTRAINT `userAchievements_id` PRIMARY KEY(`id`),
	CONSTRAINT `userAchievementIdx` UNIQUE(`userId`,`achievementType`)
);
--> statement-breakpoint
CREATE TABLE `userPredictionViews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`predictionId` int NOT NULL,
	`viewType` enum('color','size'),
	`viewedAt` timestamp DEFAULT (now()),
	`deviceType` varchar(20),
	`userAgent` text,
	CONSTRAINT `userPredictionViews_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPredictionIdx` UNIQUE(`userId`,`predictionId`,`viewType`)
);
--> statement-breakpoint
CREATE TABLE `userStatistics` (
	`userId` int NOT NULL,
	`totalViews` int DEFAULT 0,
	`totalPoints` decimal(10,2) DEFAULT '0',
	`colorTotalViews` int DEFAULT 0,
	`colorCorrect` int DEFAULT 0,
	`colorIncorrect` int DEFAULT 0,
	`colorAccuracy` decimal(5,2) DEFAULT '0',
	`colorCurrentStreak` int DEFAULT 0,
	`colorBestStreak` int DEFAULT 0,
	`sizeTotalViews` int DEFAULT 0,
	`sizeCorrect` int DEFAULT 0,
	`sizeIncorrect` int DEFAULT 0,
	`sizeAccuracy` decimal(5,2) DEFAULT '0',
	`sizeCurrentStreak` int DEFAULT 0,
	`sizeBestStreak` int DEFAULT 0,
	`statsByGame` json,
	`statsByModel` json,
	`statsByHour` json,
	`statsByDay` json,
	`firstViewAt` timestamp,
	`lastViewAt` timestamp,
	`totalSessions` int DEFAULT 0,
	`updatedAt` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userStatistics_userId` PRIMARY KEY(`userId`)
);
--> statement-breakpoint
CREATE INDEX `logAdminIdIdx` ON `adminLogs` (`adminId`);--> statement-breakpoint
CREATE INDEX `actionIdx` ON `adminLogs` (`action`);--> statement-breakpoint
CREATE INDEX `logCreatedAtIdx` ON `apiCallLogs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `logGameTypeIdx` ON `apiCallLogs` (`gameType`);--> statement-breakpoint
CREATE INDEX `gameTypeIdx` ON `gameHistory` (`gameType`);--> statement-breakpoint
CREATE INDEX `predGameTypeIdx` ON `globalPredictions` (`gameType`);--> statement-breakpoint
CREATE INDEX `modelIdx` ON `globalPredictions` (`modelUsed`);--> statement-breakpoint
CREATE INDEX `userReadIdx` ON `notifications` (`userId`,`read`);--> statement-breakpoint
CREATE INDEX `feedbackPredIdIdx` ON `predictionFeedback` (`predictionId`);--> statement-breakpoint
CREATE INDEX `feedbackUserIdIdx` ON `predictionFeedback` (`userId`);--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `profiles` (`userId`);--> statement-breakpoint
CREATE INDEX `emailIdx` ON `profiles` (`email`);--> statement-breakpoint
CREATE INDEX `subUserIdIdx` ON `subscriptions` (`userId`);--> statement-breakpoint
CREATE INDEX `statusIdx` ON `subscriptions` (`status`);--> statement-breakpoint
CREATE INDEX `achUserIdIdx` ON `userAchievements` (`userId`);--> statement-breakpoint
CREATE INDEX `viewUserIdIdx` ON `userPredictionViews` (`userId`);