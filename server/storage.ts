import {
  users,
  journalEntries,
  timelineMilestones,
  communityPosts,
  progressReports,
  crisisResources,
  otpVerifications,
  memorials,
  memorialMemories,
  dailyCheckIns,
  supportBuddies,
  buddyMessages,
  healingGoals,
  mindfulnessExercises,
  mindfulnessSessions,
  griefEducation,
  educationProgress,
  discussionThreads,
  threadResponses,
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
  type Memorial,
  type InsertMemorial,
  type MemorialMemory,
  type InsertMemorialMemory,
  type DailyCheckIn,
  type InsertDailyCheckIn,
  type SupportBuddy,
  type BuddyMessage,
  type HealingGoal,
  type InsertHealingGoal,
  type MindfulnessExercise,
  type MindfulnessSession,
  type InsertMindfulnessSession,
  type GriefEducation,
  type EducationProgress,
  type DiscussionThread,
  type ThreadResponse,
  type InsertThreadResponse,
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
  
  // Memorial operations
  createMemorial(memorial: InsertMemorial): Promise<Memorial>;
  getUserMemorials(userId: string): Promise<Memorial[]>;
  getMemorial(id: string): Promise<Memorial | undefined>;
  updateMemorial(id: string, memorial: Partial<InsertMemorial>): Promise<Memorial>;
  deleteMemorial(id: string): Promise<void>;
  
  // Memorial memory operations  
  createMemorialMemory(memory: InsertMemorialMemory): Promise<MemorialMemory>;
  getMemorialMemories(memorialId: string): Promise<MemorialMemory[]>;
  deleteMemorialMemory(id: string): Promise<void>;
  
  // Daily check-in operations
  createDailyCheckIn(checkIn: InsertDailyCheckIn): Promise<DailyCheckIn>;
  getUserDailyCheckIns(userId: string, limit?: number): Promise<DailyCheckIn[]>;
  getDailyCheckIn(userId: string, date: Date): Promise<DailyCheckIn | undefined>;
  updateDailyCheckIn(id: string, checkIn: Partial<InsertDailyCheckIn>): Promise<DailyCheckIn>;
  
  // Support buddy operations
  findSupportBuddy(userId: string, stage: string): Promise<SupportBuddy | undefined>;
  createSupportBuddy(buddy: { userId1: string; userId2: string; matchedStage: string }): Promise<SupportBuddy>;
  getUserSupportBuddies(userId: string): Promise<SupportBuddy[]>;
  updateSupportBuddyStatus(id: string, status: string): Promise<SupportBuddy>;
  
  // Buddy message operations
  createBuddyMessage(message: { buddyConnectionId: string; senderId: string; content: string }): Promise<BuddyMessage>;
  getBuddyMessages(buddyConnectionId: string): Promise<BuddyMessage[]>;
  markBuddyMessagesAsRead(buddyConnectionId: string, userId: string): Promise<void>;
  
  // Healing goal operations
  createHealingGoal(goal: InsertHealingGoal): Promise<HealingGoal>;
  getUserHealingGoals(userId: string): Promise<HealingGoal[]>;
  updateHealingGoal(id: string, goal: Partial<InsertHealingGoal>): Promise<HealingGoal>;
  completeHealingGoal(id: string): Promise<HealingGoal>;
  deleteHealingGoal(id: string): Promise<void>;
  
  // Mindfulness operations
  getMindfulnessExercises(): Promise<MindfulnessExercise[]>;
  createMindfulnessSession(session: InsertMindfulnessSession): Promise<MindfulnessSession>;
  getUserMindfulnessSessions(userId: string): Promise<MindfulnessSession[]>;
  
  // Education operations
  getGriefEducationArticles(): Promise<GriefEducation[]>;
  getGriefEducationByCategory(category: string): Promise<GriefEducation[]>;
  markEducationAsRead(userId: string, articleId: string, rating?: number): Promise<EducationProgress>;
  getUserEducationProgress(userId: string): Promise<EducationProgress[]>;
  
  // Discussion operations
  getDiscussionThreads(): Promise<DiscussionThread[]>;
  getDiscussionThreadsByCategory(category: string): Promise<DiscussionThread[]>;
  createThreadResponse(response: InsertThreadResponse): Promise<ThreadResponse>;
  getThreadResponses(threadId: string): Promise<ThreadResponse[]>;
  addResponseSupportEmoji(id: string, emoji: string): Promise<ThreadResponse>;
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

  // Memorial operations
  async createMemorial(memorial: InsertMemorial): Promise<Memorial> {
    const [created] = await db.insert(memorials).values(memorial).returning();
    return created;
  }

  async getUserMemorials(userId: string): Promise<Memorial[]> {
    return await db
      .select()
      .from(memorials)
      .where(eq(memorials.userId, userId))
      .orderBy(desc(memorials.createdAt));
  }

  async getMemorial(id: string): Promise<Memorial | undefined> {
    const [memorial] = await db.select().from(memorials).where(eq(memorials.id, id));
    return memorial;
  }

  async updateMemorial(id: string, memorial: Partial<InsertMemorial>): Promise<Memorial> {
    const [updated] = await db
      .update(memorials)
      .set({ ...memorial, updatedAt: new Date() })
      .where(eq(memorials.id, id))
      .returning();
    return updated;
  }

  async deleteMemorial(id: string): Promise<void> {
    await db.delete(memorials).where(eq(memorials.id, id));
  }

  // Memorial memory operations
  async createMemorialMemory(memory: InsertMemorialMemory): Promise<MemorialMemory> {
    const [created] = await db.insert(memorialMemories).values(memory).returning();
    return created;
  }

  async getMemorialMemories(memorialId: string): Promise<MemorialMemory[]> {
    return await db
      .select()
      .from(memorialMemories)
      .where(eq(memorialMemories.memorialId, memorialId))
      .orderBy(desc(memorialMemories.createdAt));
  }

  async deleteMemorialMemory(id: string): Promise<void> {
    await db.delete(memorialMemories).where(eq(memorialMemories.id, id));
  }

  // Daily check-in operations
  async createDailyCheckIn(checkIn: InsertDailyCheckIn): Promise<DailyCheckIn> {
    const [created] = await db.insert(dailyCheckIns).values(checkIn).returning();
    return created;
  }

  async getUserDailyCheckIns(userId: string, limit: number = 30): Promise<DailyCheckIn[]> {
    return await db
      .select()
      .from(dailyCheckIns)
      .where(eq(dailyCheckIns.userId, userId))
      .orderBy(desc(dailyCheckIns.date))
      .limit(limit);
  }

  async getDailyCheckIn(userId: string, date: Date): Promise<DailyCheckIn | undefined> {
    const [checkIn] = await db
      .select()
      .from(dailyCheckIns)
      .where(and(
        eq(dailyCheckIns.userId, userId),
        sql`DATE(${dailyCheckIns.date}) = DATE(${date})`
      ));
    return checkIn;
  }

  async updateDailyCheckIn(id: string, checkIn: Partial<InsertDailyCheckIn>): Promise<DailyCheckIn> {
    const [updated] = await db
      .update(dailyCheckIns)
      .set(checkIn)
      .where(eq(dailyCheckIns.id, id))
      .returning();
    return updated;
  }

  // Support buddy operations
  async findSupportBuddy(userId: string, stage: string): Promise<SupportBuddy | undefined> {
    const [buddy] = await db
      .select()
      .from(supportBuddies)
      .where(and(
        eq(supportBuddies.matchedStage, stage),
        eq(supportBuddies.status, "pending"),
        sql`${supportBuddies.userId1} != ${userId} AND ${supportBuddies.userId2} != ${userId}`
      ))
      .limit(1);
    return buddy;
  }

  async createSupportBuddy(buddy: { userId1: string; userId2: string; matchedStage: string }): Promise<SupportBuddy> {
    const [created] = await db.insert(supportBuddies).values(buddy).returning();
    return created;
  }

  async getUserSupportBuddies(userId: string): Promise<SupportBuddy[]> {
    return await db
      .select()
      .from(supportBuddies)
      .where(sql`${supportBuddies.userId1} = ${userId} OR ${supportBuddies.userId2} = ${userId}`)
      .orderBy(desc(supportBuddies.createdAt));
  }

  async updateSupportBuddyStatus(id: string, status: string): Promise<SupportBuddy> {
    const [updated] = await db
      .update(supportBuddies)
      .set({ status })
      .where(eq(supportBuddies.id, id))
      .returning();
    return updated;
  }

  // Buddy message operations
  async createBuddyMessage(message: { buddyConnectionId: string; senderId: string; content: string }): Promise<BuddyMessage> {
    const [created] = await db.insert(buddyMessages).values(message).returning();
    return created;
  }

  async getBuddyMessages(buddyConnectionId: string): Promise<BuddyMessage[]> {
    return await db
      .select()
      .from(buddyMessages)
      .where(eq(buddyMessages.buddyConnectionId, buddyConnectionId))
      .orderBy(buddyMessages.createdAt);
  }

  async markBuddyMessagesAsRead(buddyConnectionId: string, userId: string): Promise<void> {
    await db
      .update(buddyMessages)
      .set({ isRead: true })
      .where(and(
        eq(buddyMessages.buddyConnectionId, buddyConnectionId),
        sql`${buddyMessages.senderId} != ${userId}`
      ));
  }

  // Healing goal operations
  async createHealingGoal(goal: InsertHealingGoal): Promise<HealingGoal> {
    const [created] = await db.insert(healingGoals).values(goal).returning();
    return created;
  }

  async getUserHealingGoals(userId: string): Promise<HealingGoal[]> {
    return await db
      .select()
      .from(healingGoals)
      .where(eq(healingGoals.userId, userId))
      .orderBy(desc(healingGoals.createdAt));
  }

  async updateHealingGoal(id: string, goal: Partial<InsertHealingGoal>): Promise<HealingGoal> {
    const [updated] = await db
      .update(healingGoals)
      .set(goal)
      .where(eq(healingGoals.id, id))
      .returning();
    return updated;
  }

  async completeHealingGoal(id: string): Promise<HealingGoal> {
    const [completed] = await db
      .update(healingGoals)
      .set({ isCompleted: true, completedAt: new Date() })
      .where(eq(healingGoals.id, id))
      .returning();
    return completed;
  }

  async deleteHealingGoal(id: string): Promise<void> {
    await db.delete(healingGoals).where(eq(healingGoals.id, id));
  }

  // Mindfulness operations
  async getMindfulnessExercises(): Promise<MindfulnessExercise[]> {
    return await db
      .select()
      .from(mindfulnessExercises)
      .where(eq(mindfulnessExercises.isActive, true))
      .orderBy(mindfulnessExercises.duration, mindfulnessExercises.title);
  }

  async createMindfulnessSession(session: InsertMindfulnessSession): Promise<MindfulnessSession> {
    const [created] = await db.insert(mindfulnessSessions).values(session).returning();
    return created;
  }

  async getUserMindfulnessSessions(userId: string): Promise<MindfulnessSession[]> {
    return await db
      .select()
      .from(mindfulnessSessions)
      .where(eq(mindfulnessSessions.userId, userId))
      .orderBy(desc(mindfulnessSessions.createdAt));
  }

  // Education operations
  async getGriefEducationArticles(): Promise<GriefEducation[]> {
    return await db
      .select()
      .from(griefEducation)
      .where(eq(griefEducation.isActive, true))
      .orderBy(griefEducation.category, griefEducation.title);
  }

  async getGriefEducationByCategory(category: string): Promise<GriefEducation[]> {
    return await db
      .select()
      .from(griefEducation)
      .where(and(eq(griefEducation.category, category), eq(griefEducation.isActive, true)))
      .orderBy(griefEducation.readingTime, griefEducation.title);
  }

  async markEducationAsRead(userId: string, articleId: string, rating?: number): Promise<EducationProgress> {
    const [progress] = await db
      .insert(educationProgress)
      .values({
        userId,
        articleId,
        isCompleted: true,
        rating
      })
      .returning();
    return progress;
  }

  async getUserEducationProgress(userId: string): Promise<EducationProgress[]> {
    return await db
      .select()
      .from(educationProgress)
      .where(eq(educationProgress.userId, userId))
      .orderBy(desc(educationProgress.createdAt));
  }

  // Discussion operations
  async getDiscussionThreads(): Promise<DiscussionThread[]> {
    return await db
      .select()
      .from(discussionThreads)
      .where(eq(discussionThreads.isActive, true))
      .orderBy(discussionThreads.category, desc(discussionThreads.createdAt));
  }

  async getDiscussionThreadsByCategory(category: string): Promise<DiscussionThread[]> {
    return await db
      .select()
      .from(discussionThreads)
      .where(and(eq(discussionThreads.category, category), eq(discussionThreads.isActive, true)))
      .orderBy(desc(discussionThreads.createdAt));
  }

  async createThreadResponse(response: InsertThreadResponse): Promise<ThreadResponse> {
    const [created] = await db.insert(threadResponses).values(response).returning();
    return created;
  }

  async getThreadResponses(threadId: string): Promise<ThreadResponse[]> {
    return await db
      .select()
      .from(threadResponses)
      .where(eq(threadResponses.threadId, threadId))
      .orderBy(threadResponses.createdAt);
  }

  async addResponseSupportEmoji(id: string, emoji: string): Promise<ThreadResponse> {
    const [response] = await db
      .select()
      .from(threadResponses)
      .where(eq(threadResponses.id, id));
    
    const currentEmojis = response.supportEmojis || [];
    const [updated] = await db
      .update(threadResponses)
      .set({ supportEmojis: [...currentEmojis, emoji] })
      .where(eq(threadResponses.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
