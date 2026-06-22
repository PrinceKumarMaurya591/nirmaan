import { pgTable, text, timestamp, boolean, varchar, uuid, real, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: varchar("id", { length: 50 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull(), // 'Admin', 'Office Staff', 'Site Incharge', 'Munshi'
  email: varchar("email", { length: 255 }),
  project_id: varchar("project_id", { length: 50 }), // Null if cross-project/Admin - Legacy
  assigned_projects: jsonb("assigned_projects").default('[]'),
  phone: varchar("phone", { length: 20 }),
  pin: varchar("pin", { length: 10 }),
  petty_cash_balance: real("petty_cash_balance").default(0),
  status: varchar("status", { length: 50 }).default("Active"),
  photo: text("photo"),
  address_proof: text("address_proof"),
  created_at: timestamp("created_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: varchar("id", { length: 50 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: text("location"),
  budget: real("budget"),
  department: varchar("department", { length: 255 }),
  scheme: varchar("scheme", { length: 255 }),
  incharge: varchar("incharge", { length: 255 }),
  woValue: real("woValue"),
  documents: jsonb("documents").default('[]'),
  labors: jsonb("labors").default('[]'),
  expenses: jsonb("expenses").default('{"material": 0, "shifting": 0, "labor": 0, "machinery": 0, "misc": 0}'),
  expenseItems: jsonb("expenseItems").default('[]'),
  status: varchar("status", { length: 50 }).default("Active"),
  created_at: timestamp("created_at").defaultNow(),
});

export const attendance = pgTable("attendance", {
  id: uuid("id").primaryKey().defaultRandom(),
  project_id: uuid("project_id").notNull(),
  worker_name: varchar("worker_name", { length: 255 }).notNull(),
  role: varchar("role", { length: 100 }),
  status: varchar("status", { length: 50 }).notNull(), // 'Present', 'Absent'
  check_in_time: varchar("check_in_time", { length: 100 }),
  date: varchar("date", { length: 50 }).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

// A consolidated table for all entries made by Munshi (Material, Labour, Machinery, Payment)
export const site_entries = pgTable("site_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  project_id: uuid("project_id").notNull(),
  entry_type: varchar("entry_type", { length: 50 }).notNull(), // 'Material', 'Labour', 'Machinery', 'Payment'
  data: text("data").notNull(), // Store varying fields as JSON string or could use jsonb if supported
  submitted_by: varchar("submitted_by", { length: 255 }).notNull(),
  is_locked: boolean("is_locked").default(false), // Replaces the 24h / 5-day lock state
  created_at: timestamp("created_at").defaultNow(),
});
