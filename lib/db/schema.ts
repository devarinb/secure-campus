import { mongodbTable, mongodbEnum, objectId, text, timestamp, boolean } from 'drizzle-orm/mongodb-core';
import { relations } from 'drizzle-orm';

export const roleEnum = mongodbEnum('Role', ['ADMIN', 'STUDENT', 'FACULTY', 'GUARD']);
export const genderEnum = mongodbEnum('Gender', ['MALE', 'FEMALE', 'PREFER_NOT_TO_SAY']);
export const incidentStatusEnum = mongodbEnum('IncidentStatus', ['OPEN', 'INVESTIGATING', 'RESOLVED']);

export const users = mongodbTable('User', {
    id: objectId('_id').primaryKey(),
    email: text('email').unique().notNull(),
    name: text('name').notNull(),
    password: text('password').notNull(),
    phoneNumber: text('phoneNumber').notNull(),
    dateOfBirth: timestamp('dateOfBirth').notNull(),
    gender: genderEnum('gender').default('PREFER_NOT_TO_SAY').notNull(),
    streetAddress1: text('streetAddress1').notNull(),
    streetAddress2: text('streetAddress2'),
    country: text('country').notNull(),
    city: text('city').notNull(),
    state: text('state').notNull(),
    pincode: text('pincode').notNull(),
    role: roleEnum('role').default('STUDENT').notNull(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
});

export const alerts = mongodbTable('Alert', {
    id: objectId('_id').primaryKey(),
    name: text('name').notNull(),
    message: text('message').notNull(),
    role: roleEnum('role').notNull(),
    userIds: objectId('userIds').array(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
});

export const foundItems = mongodbTable('FoundItem', {
    id: objectId('_id').primaryKey(),
    description: text('description').notNull(),
    foundByUserId: objectId('foundByUserId').notNull(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
});

export const incidents = mongodbTable('Incident', {
    id: objectId('_id').primaryKey(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    status: incidentStatusEnum('status').default('OPEN').notNull(),
    submitterId: objectId('submitterId').notNull(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
});

export const lostItems = mongodbTable('LostItem', {
    id: objectId('_id').primaryKey(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    imageUrl: text('imageUrl'),
    reportedById: objectId('reportedById').notNull(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
});

export const visitors = mongodbTable('Visitor', {
    id: objectId('_id').primaryKey(),
    name: text('name').notNull(),
    purpose: text('purpose').notNull(),
    uniqueId: text('uniqueId').unique().notNull(),
    checkIn: timestamp('checkIn').notNull(),
    checkOut: timestamp('checkOut').notNull(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
});

export const patrols = mongodbTable('Patrol', {
    id: objectId('_id').primaryKey(),
    userId: objectId('userId').notNull(),
    area: text('area').notNull(),
    startDate: timestamp('startDate').notNull(),
    endDate: timestamp('endDate').notNull(),
    createdAt: timestamp('createdAt').defaultNow().notNull(),
    updatedAt: timestamp('updatedAt').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
    foundItems: many(foundItems),
    incidents: many(incidents),
    lostItems: many(lostItems),
    patrols: many(patrols),
}));

export const alertsRelations = relations(alerts, ({ many }) => ({
    // Note: MongoDB many-to-many isn't directly supported in the same way with objectId arrays in relations API yet, 
    // but we can query them normally.
}));

export const foundItemsRelations = relations(foundItems, ({ one }) => ({
    foundBy: one(users, {
        fields: [foundItems.foundByUserId],
        references: [users.id],
    }),
}));

export const incidentsRelations = relations(incidents, ({ one }) => ({
    submitter: one(users, {
        fields: [incidents.submitterId],
        references: [users.id],
    }),
}));

export const lostItemsRelations = relations(lostItems, ({ one }) => ({
    reportedBy: one(users, {
        fields: [lostItems.reportedById],
        references: [users.id],
    }),
}));

export const patrolsRelations = relations(patrols, ({ one }) => ({
    user: one(users, {
        fields: [patrols.userId],
        references: [users.id],
    }),
}));
