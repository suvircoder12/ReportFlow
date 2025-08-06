import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table with email/mobile authentication  
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  mobile: varchar("mobile").unique(), 
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  isEmailVerified: boolean("is_email_verified").default(false),
  isMobileVerified: boolean("is_mobile_verified").default(false),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// OTP verification table
export const otpVerifications = pgTable("otp_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email"),
  mobile: varchar("mobile"),
  otp: varchar("otp", { length: 6 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'email' or 'mobile'
  purpose: varchar("purpose", { length: 20 }).notNull(), // 'login' or 'verify'
  expiresAt: timestamp("expires_at").notNull(),
  isUsed: boolean("is_used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Grief journal entries
export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  mood: varchar("mood").notNull(), // emoji representation
  moodIntensity: integer("mood_intensity").notNull(), // 1-10 scale
  isPrivate: boolean("is_private").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Grief timeline milestones
export const timelineMilestones = pgTable("timeline_milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description"),
  emoji: varchar("emoji").notNull(),
  stage: varchar("stage").notNull(), // denial, anger, bargaining, depression, acceptance
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Community posts for anonymous sharing
export const communityPosts = pgTable("community_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").default(true),
  upvotes: integer("upvotes").default(0),
  stage: varchar("stage").notNull(),
  supportEmojis: text("support_emojis").array(), // Array of emoji reactions
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Progress reports
export const progressReports = pgTable("progress_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  weekNumber: integer("week_number").notNull(),
  overallMood: varchar("overall_mood").notNull(),
  moodTrend: varchar("mood_trend").notNull(), // improving, stable, declining
  journalEntriesCount: integer("journal_entries_count").default(0),
  milestonesCompleted: integer("milestones_completed").default(0),
  communityInteractions: integer("community_interactions").default(0),
  insights: text("insights"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Crisis resources
export const crisisResources = pgTable("crisis_resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  phoneNumber: varchar("phone_number"),
  website: varchar("website"),
  emoji: varchar("emoji").notNull(),
  category: varchar("category").notNull(), // hotline, therapy, support_group, emergency, etc.
  location: varchar("location"), // country/region for location-specific resources
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Memorial/Tribute pages
export const memorials = pgTable("memorials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(), // name of the lost loved one
  relationship: varchar("relationship"), // mother, father, friend, etc.
  dateOfBirth: timestamp("date_of_birth"),
  dateOfDeath: timestamp("date_of_death"),
  description: text("description"), // bio/memories
  profileImage: text("profile_image"), // base64 or URL
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Memorial memories/photos
export const memorialMemories = pgTable("memorial_memories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  memorialId: varchar("memorial_id").notNull().references(() => memorials.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  content: text("content"),
  memoryType: varchar("memory_type").notNull(), // story, photo, video, note
  imageData: text("image_data"), // base64 for photos
  createdAt: timestamp("created_at").defaultNow(),
});

// Daily check-ins and mood tracking
export const dailyCheckIns = pgTable("daily_check_ins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  mood: varchar("mood").notNull(), // emoji
  energy: integer("energy").notNull(), // 1-10
  grief_intensity: integer("grief_intensity").notNull(), // 1-10
  sleep_quality: integer("sleep_quality").notNull(), // 1-10
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Support buddy system
export const supportBuddies = pgTable("support_buddies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId1: varchar("user_id_1").notNull().references(() => users.id, { onDelete: "cascade" }),
  userId2: varchar("user_id_2").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: varchar("status").notNull().default("pending"), // pending, active, inactive
  matchedStage: varchar("matched_stage"), // grief stage they were matched on
  createdAt: timestamp("created_at").defaultNow(),
});

// Anonymous buddy messages
export const buddyMessages = pgTable("buddy_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  buddyConnectionId: varchar("buddy_connection_id").notNull().references(() => supportBuddies.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Healing goals and achievements
export const healingGoals = pgTable("healing_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description"),
  goalType: varchar("goal_type").notNull(), // daily, weekly, milestone
  targetDate: timestamp("target_date"),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Mindfulness and breathing exercises
export const mindfulnessExercises = pgTable("mindfulness_exercises", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  exerciseType: varchar("exercise_type").notNull(), // breathing, meditation, grounding
  duration: integer("duration").notNull(), // in minutes
  instructions: text("instructions").notNull(),
  emoji: varchar("emoji").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User mindfulness sessions
export const mindfulnessSessions = pgTable("mindfulness_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  exerciseId: varchar("exercise_id").notNull().references(() => mindfulnessExercises.id),
  duration: integer("duration").notNull(), // actual duration completed
  rating: integer("rating"), // 1-5 how helpful it was
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Grief education articles
export const griefEducation = pgTable("grief_education", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  category: varchar("category").notNull(), // stages, coping, myths, types
  readingTime: integer("reading_time"), // estimated minutes
  emoji: varchar("emoji").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User reading progress
export const educationProgress = pgTable("education_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  articleId: varchar("article_id").notNull().references(() => griefEducation.id),
  isCompleted: boolean("is_completed").default(false),
  rating: integer("rating"), // 1-5 how helpful
  createdAt: timestamp("created_at").defaultNow(),
});

// Enhanced community features - discussion threads
export const discussionThreads = pgTable("discussion_threads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // loss_type, age_group, stage, general
  emoji: varchar("emoji").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Thread responses
export const threadResponses = pgTable("thread_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  threadId: varchar("thread_id").notNull().references(() => discussionThreads.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  isAnonymous: boolean("is_anonymous").default(true),
  supportEmojis: text("support_emojis").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Create insert schemas
export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMemorialSchema = createInsertSchema(memorials).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMemorialMemorySchema = createInsertSchema(memorialMemories).omit({
  id: true,
  createdAt: true,
});

export const insertDailyCheckInSchema = createInsertSchema(dailyCheckIns).omit({
  id: true,
  createdAt: true,
});

export const insertHealingGoalSchema = createInsertSchema(healingGoals).omit({
  id: true,
  createdAt: true,
});

export const insertMindfulnessSessionSchema = createInsertSchema(mindfulnessSessions).omit({
  id: true,
  createdAt: true,
});

export const insertThreadResponseSchema = createInsertSchema(threadResponses).omit({
  id: true,
  createdAt: true,
});

export const insertTimelineMilestoneSchema = createInsertSchema(timelineMilestones).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  upvotes: true,
  supportEmojis: true,
});

export const insertProgressReportSchema = createInsertSchema(progressReports).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// OTP types
export type InsertOTPVerification = typeof otpVerifications.$inferInsert;
export type OTPVerification = typeof otpVerifications.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertTimelineMilestone = z.infer<typeof insertTimelineMilestoneSchema>;
export type TimelineMilestone = typeof timelineMilestones.$inferSelect;
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type CommunityPost = typeof communityPosts.$inferSelect;
export type InsertProgressReport = z.infer<typeof insertProgressReportSchema>;
export type ProgressReport = typeof progressReports.$inferSelect;
export type CrisisResource = typeof crisisResources.$inferSelect;

// New feature types
export type InsertMemorial = z.infer<typeof insertMemorialSchema>;
export type Memorial = typeof memorials.$inferSelect;
export type InsertMemorialMemory = z.infer<typeof insertMemorialMemorySchema>;
export type MemorialMemory = typeof memorialMemories.$inferSelect;
export type InsertDailyCheckIn = z.infer<typeof insertDailyCheckInSchema>;
export type DailyCheckIn = typeof dailyCheckIns.$inferSelect;
export type SupportBuddy = typeof supportBuddies.$inferSelect;
export type BuddyMessage = typeof buddyMessages.$inferSelect;
export type InsertHealingGoal = z.infer<typeof insertHealingGoalSchema>;
export type HealingGoal = typeof healingGoals.$inferSelect;
export type MindfulnessExercise = typeof mindfulnessExercises.$inferSelect;
export type InsertMindfulnessSession = z.infer<typeof insertMindfulnessSessionSchema>;
export type MindfulnessSession = typeof mindfulnessSessions.$inferSelect;
export type GriefEducation = typeof griefEducation.$inferSelect;
export type EducationProgress = typeof educationProgress.$inferSelect;
export type DiscussionThread = typeof discussionThreads.$inferSelect;
export type InsertThreadResponse = z.infer<typeof insertThreadResponseSchema>;
export type ThreadResponse = typeof threadResponses.$inferSelect;
