import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  date,
  integer,
  time,
  pgEnum,
  unique,
} from "drizzle-orm/pg-core";

export const membershipStatusEnum = pgEnum("membership_status_enum", ["active", "expired"]);
export const classStatusEnum = pgEnum("class_status_enum", ["confirmed", "cancelled"]);
export const userRoleEnum = pgEnum("user_role_enum", ["admin", "client"]);

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(), // References auth.users(id)
  fullName: text("full_name").notNull(),
  role: userRoleEnum("role").default("client").notNull(),
  phone: text("phone"),
  membershipStatus: boolean("membership_status").default(false),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
});

export const memberships = pgTable("memberships", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
  startDate: date("start_date").notNull(),
  expiryDate: date("expiry_date").notNull(),
  status: membershipStatusEnum("status").default("active").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
});

export const classes = pgTable("classes", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  colorCode: text("color_code"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
});

export const schedules = pgTable("schedules", {
  id: uuid("id").defaultRandom().primaryKey(),
  classId: uuid("class_id").references(() => classes.id, { onDelete: "cascade" }).notNull(),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Sunday, 6=Saturday
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  maxCapacity: integer("max_capacity").default(10).notNull(),
  instructorName: text("instructor_name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
  scheduleId: uuid("schedule_id").references(() => schedules.id, { onDelete: "cascade" }).notNull(),
  bookingDate: date("booking_date").notNull(),
  status: classStatusEnum("status").default("confirmed").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
}, (t) => [
  unique().on(t.profileId, t.scheduleId, t.bookingDate),
]);
