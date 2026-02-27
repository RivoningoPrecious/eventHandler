require('dotenv').config();
const mysql = require('mysql2/promise');

const migrationSQL = `
-- CreateTable
CREATE TABLE \`User\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`email\` VARCHAR(191) NOT NULL,
    \`name\` VARCHAR(191) NOT NULL,
    \`role\` ENUM('ADMIN', 'ORGANIZER', 'ATTENDEE') NOT NULL,
    \`address\` VARCHAR(191) NULL,
    \`cellphone_number\` VARCHAR(191) NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,
    \`deletedAt\` DATETIME(3) NULL,
    \`active\` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX \`User_email_key\`(\`email\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Account\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`userId\` VARCHAR(191) NOT NULL,
    \`passwordHash\` VARCHAR(191) NOT NULL,
    \`emailVerified\` BOOLEAN NOT NULL DEFAULT false,
    \`failedLoginAttempts\` INTEGER NOT NULL DEFAULT 0,
    \`lockedAt\` DATETIME(3) NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,

    UNIQUE INDEX \`Account_userId_key\`(\`userId\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Session\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`accountId\` VARCHAR(191) NOT NULL,
    \`ipAddress\` VARCHAR(191) NULL,
    \`userAgent\` VARCHAR(191) NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`expiresAt\` DATETIME(3) NOT NULL,

    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`AuthToken\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`accountId\` VARCHAR(191) NOT NULL,
    \`type\` ENUM('REFRESH', 'RESET_PASSWORD', 'VERIFY_EMAIL') NOT NULL,
    \`token\` VARCHAR(191) NOT NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`expiresAt\` DATETIME(3) NOT NULL,
    \`ipAddress\` VARCHAR(191) NULL,
    \`userAgent\` VARCHAR(191) NULL,

    UNIQUE INDEX \`AuthToken_token_key\`(\`token\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`OrganizerProfile\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`userId\` VARCHAR(191) NOT NULL,
    \`isInternal\` BOOLEAN NOT NULL DEFAULT false,
    \`verified\` BOOLEAN NOT NULL DEFAULT false,
    \`verifiedByAdminId\` VARCHAR(191) NULL,
    \`verifiedAt\` DATETIME(3) NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,

    UNIQUE INDEX \`OrganizerProfile_userId_key\`(\`userId\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Document\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`userId\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NULL,
    \`purchaseId\` VARCHAR(191) NULL,
    \`bookingId\` VARCHAR(191) NULL,
    \`type\` ENUM('ID', 'PROOF_OF_EMPLOYMENT', 'ORGANIZER_CERT', 'INVOICE', 'OTHER') NOT NULL DEFAULT 'ID',
    \`filename\` VARCHAR(191) NOT NULL,
    \`mimetype\` VARCHAR(191) NULL,
    \`url\` VARCHAR(191) NULL,
    \`content\` LONGBLOB NULL,
    \`size\` INTEGER NULL,
    \`eventName\` VARCHAR(191) NULL,
    \`status\` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    \`submittedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`reviewedAt\` DATETIME(3) NULL,
    \`reviewedBy\` VARCHAR(191) NULL,
    \`deletedAt\` DATETIME(3) NULL,
    \`organizerProfileId\` VARCHAR(191) NULL,

    INDEX \`Document_purchaseId_type_idx\`(\`purchaseId\`, \`type\`),
    INDEX \`Document_bookingId_type_idx\`(\`bookingId\`, \`type\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Venue\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`name\` VARCHAR(191) NOT NULL,
    \`location\` VARCHAR(191) NOT NULL,
    \`capacity\` INTEGER NOT NULL,
    \`type\` ENUM('AUDITORIUM', 'CLASSROOM', 'HALL', 'OTHER') NOT NULL DEFAULT 'HALL',
    \`typeOther\` VARCHAR(191) NULL,
    \`rateType\` ENUM('PER_HOUR', 'PER_DAY', 'OTHER') NOT NULL DEFAULT 'PER_DAY',
    \`price\` DECIMAL(65, 30) NOT NULL,
    \`depositValue\` DECIMAL(65, 30) NULL,
    \`rating\` INTEGER NULL DEFAULT 0,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,
    \`deletedAt\` DATETIME(3) NULL,
    \`imageUrls\` JSON NOT NULL,

    UNIQUE INDEX \`Venue_name_key\`(\`name\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Purchase\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`userId\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NOT NULL,
    \`amount\` DECIMAL(65, 30) NOT NULL,
    \`currency\` VARCHAR(191) NOT NULL DEFAULT 'ZAR',
    \`status\` ENUM('INITIATED', 'PENDING', 'COMPLETED', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'INITIATED',
    \`paymentMethod\` ENUM('CARD', 'EFT', 'CASH') NULL,
    \`providerTransaction\` VARCHAR(191) NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,
    \`deletedAt\` DATETIME(3) NULL,
    \`ticketDefinitionId\` VARCHAR(191) NOT NULL,

    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Booking\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NOT NULL,
    \`organizerId\` VARCHAR(191) NOT NULL,
    \`venueId\` VARCHAR(191) NOT NULL,
    \`calculatedCost\` DECIMAL(65, 30) NOT NULL,
    \`depositRequired\` DECIMAL(65, 30) NULL,
    \`depositPaid\` BOOLEAN NOT NULL DEFAULT false,
    \`totalPaid\` DECIMAL(65, 30) NOT NULL DEFAULT 0.0,
    \`status\` ENUM('PENDING_DEPOSIT', 'PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'PENDING_PAYMENT',
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,
    \`calendarId\` VARCHAR(191) NULL,

    UNIQUE INDEX \`Booking_eventId_key\`(\`eventId\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Invoice\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`purchaseId\` VARCHAR(191) NULL,
    \`bookingId\` VARCHAR(191) NULL,
    \`invoiceNo\` VARCHAR(191) NOT NULL,
    \`amount\` DECIMAL(65, 30) NOT NULL,
    \`currency\` VARCHAR(191) NOT NULL DEFAULT 'ZAR',
    \`issuedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`status\` ENUM('PENDING', 'PAID', 'CANCELLED', 'OVERDUE') NOT NULL DEFAULT 'PENDING',
    \`venueIssuerId\` VARCHAR(191) NOT NULL,

    UNIQUE INDEX \`Invoice_purchaseId_key\`(\`purchaseId\`),
    UNIQUE INDEX \`Invoice_bookingId_key\`(\`bookingId\`),
    UNIQUE INDEX \`Invoice_invoiceNo_key\`(\`invoiceNo\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`VenueIssuer\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`institutionName\` VARCHAR(191) NOT NULL,
    \`institutionAddress\` JSON NOT NULL,
    \`institutionLogoUrl\` VARCHAR(191) NULL,
    \`institutionLogo\` LONGBLOB NULL,
    \`otherDetails\` JSON NOT NULL,

    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Tool\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`name\` VARCHAR(191) NOT NULL,
    \`quantity\` INTEGER NOT NULL DEFAULT 1,
    \`active\` BOOLEAN NOT NULL DEFAULT true,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,

    UNIQUE INDEX \`Tool_name_key\`(\`name\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Event\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`name\` VARCHAR(191) NOT NULL,
    \`description\` VARCHAR(191) NOT NULL,
    \`startDateTime\` DATETIME(3) NOT NULL,
    \`endDateTime\` DATETIME(3) NOT NULL,
    \`status\` ENUM('DRAFT', 'PUBLISHED', 'ONGOING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    \`expectedAttend\` INTEGER NULL,
    \`totalTickets\` INTEGER NULL,
    \`isFree\` BOOLEAN NOT NULL DEFAULT true,
    \`ticketRequired\` BOOLEAN NOT NULL DEFAULT true,
    \`autoDistribute\` BOOLEAN NOT NULL DEFAULT true,
    \`allowAttendeePurchase\` BOOLEAN NOT NULL DEFAULT false,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,
    \`deletedAt\` DATETIME(3) NULL,
    \`venueId\` VARCHAR(191) NOT NULL,
    \`organizerId\` VARCHAR(191) NOT NULL,
    \`themeId\` VARCHAR(191) NULL,
    \`requestedResourcesAndServices\` JSON NULL,

    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`TicketDefinition\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NOT NULL,
    \`name\` VARCHAR(191) NOT NULL,
    \`price\` DECIMAL(65, 30) NOT NULL,
    \`quantity\` INTEGER NOT NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,
    \`deletedAt\` DATETIME(3) NULL,

    UNIQUE INDEX \`TicketDefinition_eventId_name_key\`(\`eventId\`, \`name\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Registration\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`userId\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NOT NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`source\` VARCHAR(191) NULL,
    \`requestedTicket\` BOOLEAN NOT NULL DEFAULT true,
    \`status\` ENUM('PENDING', 'APPROVED', 'REJECTED', 'ALLOCATED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',

    UNIQUE INDEX \`Registration_userId_eventId_key\`(\`userId\`, \`eventId\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Attendance\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`userId\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NOT NULL,
    \`status\` ENUM('CHECKED_IN', 'CHECKED_OUT', 'ATTENDED', 'NO_SHOW') NOT NULL,
    \`checkedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX \`Attendance_userId_eventId_key\`(\`userId\`, \`eventId\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Ticket\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NOT NULL,
    \`userId\` VARCHAR(191) NULL,
    \`registrationId\` VARCHAR(191) NULL,
    \`purchaseId\` VARCHAR(191) NULL,
    \`ticketDefinitionId\` VARCHAR(191) NOT NULL,
    \`type\` VARCHAR(191) NOT NULL,
    \`price\` DECIMAL(65, 30) NOT NULL,
    \`qrcodeORurl\` JSON NOT NULL,
    \`issuedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`redeemed\` BOOLEAN NOT NULL DEFAULT false,
    \`redeemedAt\` DATETIME(3) NULL,
    \`deletedAt\` DATETIME(3) NULL,

    UNIQUE INDEX \`Ticket_registrationId_key\`(\`registrationId\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`LiquorRequest\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NOT NULL,
    \`startTime\` DATETIME(3) NOT NULL,
    \`endTime\` DATETIME(3) NOT NULL,
    \`policyAgreed\` BOOLEAN NOT NULL DEFAULT false,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,
    \`approvalId\` VARCHAR(191) NULL,

    UNIQUE INDEX \`LiquorRequest_approvalId_key\`(\`approvalId\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Approval\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`targetType\` VARCHAR(191) NOT NULL,
    \`targetId\` VARCHAR(191) NOT NULL,
    \`type\` ENUM('SAFETY', 'LIQUOR', 'NOISE', 'GENERAL', 'ORGANIZER_DOC', 'ATTENDEE_DOC') NOT NULL,
    \`status\` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    \`approverId\` VARCHAR(191) NULL,
    \`notes\` VARCHAR(191) NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,
    \`organizerProfileId\` VARCHAR(191) NULL,
    \`eventId\` VARCHAR(191) NULL,

    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Report\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`eventId\` VARCHAR(191) NOT NULL,
    \`authorId\` VARCHAR(191) NULL,
    \`content\` VARCHAR(191) NOT NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Theme\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`name\` VARCHAR(191) NOT NULL,
    \`description\` VARCHAR(191) NULL,
    \`imageUrl\` VARCHAR(191) NULL,
    \`image\` LONGBLOB NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,

    UNIQUE INDEX \`Theme_name_key\`(\`name\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`SystemSetting\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`key\` VARCHAR(191) NOT NULL,
    \`value\` VARCHAR(191) NOT NULL,
    \`description\` VARCHAR(191) NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,

    UNIQUE INDEX \`SystemSetting_key_key\`(\`key\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`Calendar\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`date\` DATETIME(3) NOT NULL,
    \`startTime\` VARCHAR(191) NOT NULL,
    \`endTime\` VARCHAR(191) NOT NULL,
    \`venueIds\` JSON NOT NULL,
    \`createdById\` VARCHAR(191) NULL,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    \`updatedAt\` DATETIME(3) NOT NULL,

    UNIQUE INDEX \`Calendar_date_startTime_endTime_key\`(\`date\`, \`startTime\`, \`endTime\`),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE \`_ToolToVenue\` (
    \`A\` VARCHAR(191) NOT NULL,
    \`B\` VARCHAR(191) NOT NULL,

    UNIQUE INDEX \`_ToolToVenue_AB_unique\`(\`A\`, \`B\`),
    INDEX \`_ToolToVenue_B_index\`(\`B\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE \`Account\` ADD CONSTRAINT \`Account_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Session\` ADD CONSTRAINT \`Session_accountId_fkey\` FOREIGN KEY (\`accountId\`) REFERENCES \`Account\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`AuthToken\` ADD CONSTRAINT \`AuthToken_accountId_fkey\` FOREIGN KEY (\`accountId\`) REFERENCES \`Account\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`OrganizerProfile\` ADD CONSTRAINT \`OrganizerProfile_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`OrganizerProfile\` ADD CONSTRAINT \`OrganizerProfile_verifiedByAdminId_fkey\` FOREIGN KEY (\`verifiedByAdminId\`) REFERENCES \`User\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Document\` ADD CONSTRAINT \`Document_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Document\` ADD CONSTRAINT \`Document_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Document\` ADD CONSTRAINT \`Document_purchaseId_fkey\` FOREIGN KEY (\`purchaseId\`) REFERENCES \`Purchase\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Document\` ADD CONSTRAINT \`Document_bookingId_fkey\` FOREIGN KEY (\`bookingId\`) REFERENCES \`Booking\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Document\` ADD CONSTRAINT \`Document_organizerProfileId_fkey\` FOREIGN KEY (\`organizerProfileId\`) REFERENCES \`OrganizerProfile\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Purchase\` ADD CONSTRAINT \`Purchase_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Purchase\` ADD CONSTRAINT \`Purchase_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Booking\` ADD CONSTRAINT \`Booking_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Booking\` ADD CONSTRAINT \`Booking_organizerId_fkey\` FOREIGN KEY (\`organizerId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Booking\` ADD CONSTRAINT \`Booking_venueId_fkey\` FOREIGN KEY (\`venueId\`) REFERENCES \`Venue\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Booking\` ADD CONSTRAINT \`Booking_calendarId_fkey\` FOREIGN KEY (\`calendarId\`) REFERENCES \`Calendar\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Invoice\` ADD CONSTRAINT \`Invoice_venueIssuerId_fkey\` FOREIGN KEY (\`venueIssuerId\`) REFERENCES \`VenueIssuer\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Invoice\` ADD CONSTRAINT \`Invoice_purchaseId_fkey\` FOREIGN KEY (\`purchaseId\`) REFERENCES \`Purchase\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Invoice\` ADD CONSTRAINT \`Invoice_bookingId_fkey\` FOREIGN KEY (\`bookingId\`) REFERENCES \`Booking\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Event\` ADD CONSTRAINT \`Event_venueId_fkey\` FOREIGN KEY (\`venueId\`) REFERENCES \`Venue\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Event\` ADD CONSTRAINT \`Event_organizerId_fkey\` FOREIGN KEY (\`organizerId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Event\` ADD CONSTRAINT \`Event_themeId_fkey\` FOREIGN KEY (\`themeId\`) REFERENCES \`Theme\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`TicketDefinition\` ADD CONSTRAINT \`TicketDefinition_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Registration\` ADD CONSTRAINT \`Registration_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Registration\` ADD CONSTRAINT \`Registration_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Attendance\` ADD CONSTRAINT \`Attendance_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Attendance\` ADD CONSTRAINT \`Attendance_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Ticket\` ADD CONSTRAINT \`Ticket_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Ticket\` ADD CONSTRAINT \`Ticket_userId_fkey\` FOREIGN KEY (\`userId\`) REFERENCES \`User\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Ticket\` ADD CONSTRAINT \`Ticket_registrationId_fkey\` FOREIGN KEY (\`registrationId\`) REFERENCES \`Registration\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Ticket\` ADD CONSTRAINT \`Ticket_purchaseId_fkey\` FOREIGN KEY (\`purchaseId\`) REFERENCES \`Purchase\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Ticket\` ADD CONSTRAINT \`Ticket_ticketDefinitionId_fkey\` FOREIGN KEY (\`ticketDefinitionId\`) REFERENCES \`TicketDefinition\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`LiquorRequest\` ADD CONSTRAINT \`LiquorRequest_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`LiquorRequest\` ADD CONSTRAINT \`LiquorRequest_approvalId_fkey\` FOREIGN KEY (\`approvalId\`) REFERENCES \`Approval\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Approval\` ADD CONSTRAINT \`Approval_approverId_fkey\` FOREIGN KEY (\`approverId\`) REFERENCES \`User\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Approval\` ADD CONSTRAINT \`Approval_organizerProfileId_fkey\` FOREIGN KEY (\`organizerProfileId\`) REFERENCES \`OrganizerProfile\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Approval\` ADD CONSTRAINT \`Approval_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Report\` ADD CONSTRAINT \`Report_eventId_fkey\` FOREIGN KEY (\`eventId\`) REFERENCES \`Event\`(\`id\`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Report\` ADD CONSTRAINT \`Report_authorId_fkey\` FOREIGN KEY (\`authorId\`) REFERENCES \`User\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`Calendar\` ADD CONSTRAINT \`Calendar_createdById_fkey\` FOREIGN KEY (\`createdById\`) REFERENCES \`User\`(\`id\`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`_ToolToVenue\` ADD CONSTRAINT \`_ToolToVenue_A_fkey\` FOREIGN KEY (\`A\`) REFERENCES \`Tool\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE \`_ToolToVenue\` ADD CONSTRAINT \`_ToolToVenue_B_fkey\` FOREIGN KEY (\`B\`) REFERENCES \`Venue\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE;
`;

async function runMigration() {
  let connection;
  
  try {
    console.log('🔄 Connecting to MySQL database...');
    
    // Build connection config from environment variables
    const connectionConfig = {
      host: process.env.DB_SERVER || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || 'root',
      database: process.env.DB_NAME || 'event_handler_db',
      multipleStatements: true
    };

    connection = await mysql.createConnection(connectionConfig);
    console.log('✅ Connected to database successfully');

    // Split SQL statements by semicolons and execute them
    console.log('🔄 Running migration SQL...');
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    let successCount = 0;
    let skipCount = 0;

    for (const statement of statements) {
      try {
        await connection.execute(statement);
        successCount++;
      } catch (error) {
        // If table already exists, skip it
        if (error.code === 'ER_TABLE_EXISTS_ERROR') {
          skipCount++;
          console.log(`⚠️  Table already exists, skipping: ${error.message}`);
        } else if (error.code === 'ER_DUP_KEYNAME') {
          skipCount++;
          console.log(`⚠️  Index already exists, skipping: ${error.message}`);
        } else {
          throw error;
        }
      }
    }

    console.log('✅ Migration completed successfully!');
    console.log(`   - Executed: ${successCount} statements`);
    console.log(`   - Skipped: ${skipCount} statements (already exist)`);
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Check if required environment variables are set
if (!process.env.DB_NAME) {
  console.error('❌ Error: Required environment variables are not set.');
  console.error('Please ensure you have a .env file with DB_USER, DB_PASS, DB_NAME, DB_SERVER, and DB_PORT');
  process.exit(1);
}

runMigration();
