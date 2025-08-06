import {
  users,
  journalEntries,
  timelineMilestones,
  communityPosts,
  progressReports,
  crisisResources,
  otpVerifications,
  type User,
  type UpsertUser,
  type InsertUser,
  type InsertJournalEntry,
  type JournalEntry,
  type InsertTimelineMilestone,
  type TimelineMilestone,
  type InsertCommunityPost,
  type CommunityPost,
  type InsertProgressReport,
  type ProgressReport,
  type CrisisResource,
  type InsertOTPVerification,
  type OTPVerification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations 
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  getUserByContact(type: 'email' | 'mobile', contact: string): Promise<User | undefined>;
  
  // OTP operations
  createOTPVerification(otp: InsertOTPVerification): Promise<OTPVerification>;
  verifyOTP(contact: string, otp: string, type: 'email' | 'mobile'): Promise<OTPVerification | undefined>;
  markOTPAsUsed(id: string): Promise<void>;
  cleanupExpiredOTPs(): Promise<void>;
  
  // Journal operations
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getUserJournalEntries(userId: string): Promise<JournalEntry[]>;
  updateJournalEntry(id: string, entry: Partial<InsertJournalEntry>): Promise<JournalEntry>;
  deleteJournalEntry(id: string): Promise<void>;
  
  // Timeline operations
  createTimelineMilestone(milestone: InsertTimelineMilestone): Promise<TimelineMilestone>;
  getUserTimelineMilestones(userId: string): Promise<TimelineMilestone[]>;
  updateTimelineMilestone(id: string, milestone: Partial<InsertTimelineMilestone>): Promise<TimelineMilestone>;
  completeTimelineMilestone(id: string): Promise<TimelineMilestone>;
  getPublicTimelineMilestones(): Promise<TimelineMilestone[]>;
  
  // Community operations
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  getCommunityPosts(stage?: string): Promise<CommunityPost[]>;
  upvoteCommunityPost(id: string): Promise<CommunityPost>;
  addSupportEmoji(id: string, emoji: string): Promise<CommunityPost>;
  
  // Progress report operations
  createProgressReport(report: InsertProgressReport): Promise<ProgressReport>;
  getUserProgressReports(userId: string): Promise<ProgressReport[]>;
  getLatestProgressReport(userId: string): Promise<ProgressReport | undefined>;
  
  // Crisis resources
  getCrisisResources(): Promise<CrisisResource[]>;
  getCrisisResourcesByCategory(category: string): Promise<CrisisResource[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUserByContact(type: 'email' | 'mobile', contact: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(type === 'email' ? eq(users.email, contact) : eq(users.mobile, contact));
    return user;
  }

  // OTP operations
  async createOTPVerification(otpData: InsertOTPVerification): Promise<OTPVerification> {
    const [otp] = await db
      .insert(otpVerifications)
      .values(otpData)
      .returning();
    return otp;
  }

  async verifyOTP(contact: string, otp: string, type: 'email' | 'mobile'): Promise<OTPVerification | undefined> {
    const [verification] = await db
      .select()
      .from(otpVerifications)
      .where(
        and(
          type === 'email' ? eq(otpVerifications.email, contact) : eq(otpVerifications.mobile, contact),
          eq(otpVerifications.otp, otp),
          eq(otpVerifications.isUsed, false),
          sql`${otpVerifications.expiresAt} > NOW()`
        )
      )
      .orderBy(desc(otpVerifications.createdAt))
      .limit(1);
    return verification;
  }

  async markOTPAsUsed(id: string): Promise<void> {
    await db
      .update(otpVerifications)
      .set({ isUsed: true })
      .where(eq(otpVerifications.id, id));
  }

  async cleanupExpiredOTPs(): Promise<void> {
    await db
      .delete(otpVerifications)
      .where(sql`${otpVerifications.expiresAt} <= NOW() OR ${otpVerifications.isUsed} = true`);
  }

  // Journal operations
  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const [journalEntry] = await db
      .insert(journalEntries)
      .values(entry)
      .returning();
    return journalEntry;
  }

  async getUserJournalEntries(userId: string): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt));
  }

  async updateJournalEntry(id: string, entry: Partial<InsertJournalEntry>): Promise<JournalEntry> {
    const [updated] = await db
      .update(journalEntries)
      .set({ ...entry, updatedAt: new Date() })
      .where(eq(journalEntries.id, id))
      .returning();
    return updated;
  }

  async deleteJournalEntry(id: string): Promise<void> {
    await db.delete(journalEntries).where(eq(journalEntries.id, id));
  }

  // Timeline operations
  async createTimelineMilestone(milestone: InsertTimelineMilestone): Promise<TimelineMilestone> {
    const [created] = await db
      .insert(timelineMilestones)
      .values(milestone)
      .returning();
    return created;
  }

  async getUserTimelineMilestones(userId: string): Promise<TimelineMilestone[]> {
    return await db
      .select()
      .from(timelineMilestones)
      .where(eq(timelineMilestones.userId, userId))
      .orderBy(timelineMilestones.createdAt);
  }

  async updateTimelineMilestone(id: string, milestone: Partial<InsertTimelineMilestone>): Promise<TimelineMilestone> {
    const [updated] = await db
      .update(timelineMilestones)
      .set(milestone)
      .where(eq(timelineMilestones.id, id))
      .returning();
    return updated;
  }

  async completeTimelineMilestone(id: string): Promise<TimelineMilestone> {
    const [completed] = await db
      .update(timelineMilestones)
      .set({ isCompleted: true, completedAt: new Date() })
      .where(eq(timelineMilestones.id, id))
      .returning();
    return completed;
  }

  async getPublicTimelineMilestones(): Promise<TimelineMilestone[]> {
    // Return example/template timeline milestones for public viewing
    return [
      {
        id: "public-1",
        userId: "example",
        title: "Initial Shock and Disbelief",
        description: "The first days after loss feel surreal. Nothing seems real, and I keep expecting them to walk through the door.",
        stage: "Denial",
        isCompleted: false,
        emoji: "😶",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "public-2", 
        userId: "example",
        title: "Waves of Overwhelming Sadness",
        description: "Grief comes in waves throughout the day. Sometimes I'm okay, then suddenly I'm not.",
        stage: "Depression",
        isCompleted: false,
        emoji: "😔",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "public-3",
        userId: "example", 
        title: "Finding Small Moments of Peace",
        description: "Beginning to find brief moments where memories bring comfort instead of just pain.",
        stage: "Acceptance",
        isCompleted: false,
        emoji: "🕊️",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "public-4",
        userId: "example",
        title: "Anger at the Situation",
        description: "Feeling angry that this had to happen. Why them? Why now? It's not fair.",
        stage: "Anger",
        isCompleted: false,
        emoji: "😤",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "public-5",
        userId: "example",
        title: "Trying to Make Deals",
        description: "Wishing I could have done something different, made different choices to prevent this loss.",
        stage: "Bargaining", 
        isCompleted: false,
        emoji: "🙏",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
  }

  // Community operations
  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const [created] = await db
      .insert(communityPosts)
      .values(post)
      .returning();
    return created;
  }

  async getCommunityPosts(stage?: string): Promise<CommunityPost[]> {
    const query = db.select().from(communityPosts);
    
    if (stage) {
      return await query
        .where(eq(communityPosts.stage, stage))
        .orderBy(desc(communityPosts.createdAt));
    }
    
    return await query.orderBy(desc(communityPosts.createdAt));
  }

  async upvoteCommunityPost(id: string): Promise<CommunityPost> {
    const [updated] = await db
      .update(communityPosts)
      .set({ upvotes: sql`${communityPosts.upvotes} + 1` })
      .where(eq(communityPosts.id, id))
      .returning();
    return updated;
  }

  async addSupportEmoji(id: string, emoji: string): Promise<CommunityPost> {
    const [post] = await db
      .select()
      .from(communityPosts)
      .where(eq(communityPosts.id, id));
    
    const currentEmojis = post.supportEmojis || [];
    const [updated] = await db
      .update(communityPosts)
      .set({ supportEmojis: [...currentEmojis, emoji] })
      .where(eq(communityPosts.id, id))
      .returning();
    return updated;
  }

  // Progress report operations
  async createProgressReport(report: InsertProgressReport): Promise<ProgressReport> {
    const [created] = await db
      .insert(progressReports)
      .values(report)
      .returning();
    return created;
  }

  async getUserProgressReports(userId: string): Promise<ProgressReport[]> {
    return await db
      .select()
      .from(progressReports)
      .where(eq(progressReports.userId, userId))
      .orderBy(desc(progressReports.weekNumber));
  }

  async getLatestProgressReport(userId: string): Promise<ProgressReport | undefined> {
    const [latest] = await db
      .select()
      .from(progressReports)
      .where(eq(progressReports.userId, userId))
      .orderBy(desc(progressReports.weekNumber))
      .limit(1);
    return latest;
  }

  // Crisis resources
  async getCrisisResources(): Promise<CrisisResource[]> {
    return await db
      .select()
      .from(crisisResources)
      .where(eq(crisisResources.isActive, true))
      .orderBy(crisisResources.category);
  }

  async getCrisisResourcesByCategory(category: string): Promise<CrisisResource[]> {
    return await db
      .select()
      .from(crisisResources)
      .where(and(
        eq(crisisResources.category, category),
        eq(crisisResources.isActive, true)
      ))
      .orderBy(crisisResources.title);
  }
}

export const storage = new DatabaseStorage();
