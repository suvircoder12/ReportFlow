import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupOTPAuth, requireAuth } from "./otpAuth";
import { insertJournalEntrySchema, insertTimelineMilestoneSchema, insertCommunityPostSchema, insertProgressReportSchema } from "@shared/schema";
import { ZodError } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup OTP authentication
  setupOTPAuth(app);

  // Auth routes are now handled by setupOTPAuth

  // Journal routes - require authentication
  app.get('/api/journal', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const entries = await storage.getUserJournalEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching journal entries:", error);
      res.status(500).json({ message: "Failed to fetch journal entries" });
    }
  });

  app.post('/api/journal', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const entryData = insertJournalEntrySchema.parse({ ...req.body, userId });
      const entry = await storage.createJournalEntry(entryData);
      res.json(entry);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid journal entry data", errors: error.errors });
      } else {
        console.error("Error creating journal entry:", error);
        res.status(500).json({ message: "Failed to create journal entry" });
      }
    }
  });

  app.put('/api/journal/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updateData = insertJournalEntrySchema.partial().parse(req.body);
      const entry = await storage.updateJournalEntry(id, updateData);
      res.json(entry);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid journal entry data", errors: error.errors });
      } else {
        console.error("Error updating journal entry:", error);
        res.status(500).json({ message: "Failed to update journal entry" });
      }
    }
  });

  app.delete('/api/journal/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteJournalEntry(id);
      res.json({ message: "Journal entry deleted successfully" });
    } catch (error) {
      console.error("Error deleting journal entry:", error);
      res.status(500).json({ message: "Failed to delete journal entry" });
    }
  });

  // Timeline routes - PUBLIC for universal access
  app.get('/api/timeline', async (req: any, res) => {
    try {
      // For anonymous access, return shared/public timeline examples
      const publicMilestones = await storage.getPublicTimelineMilestones();
      res.json(publicMilestones);
    } catch (error) {
      console.error("Error fetching timeline milestones:", error);
      res.status(500).json({ message: "Failed to fetch timeline milestones" });
    }
  });

  app.post('/api/timeline', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const milestoneData = insertTimelineMilestoneSchema.parse({ ...req.body, userId });
      const milestone = await storage.createTimelineMilestone(milestoneData);
      res.json(milestone);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid milestone data", errors: error.errors });
      } else {
        console.error("Error creating timeline milestone:", error);
        res.status(500).json({ message: "Failed to create timeline milestone" });
      }
    }
  });

  app.put('/api/timeline/:id/complete', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const milestone = await storage.completeTimelineMilestone(id);
      res.json(milestone);
    } catch (error) {
      console.error("Error completing milestone:", error);
      res.status(500).json({ message: "Failed to complete milestone" });
    }
  });

  // Community routes
  app.get('/api/community', async (req, res) => {
    try {
      const { stage } = req.query;
      const posts = await storage.getCommunityPosts(stage as string);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ message: "Failed to fetch community posts" });
    }
  });

  app.post('/api/community', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const postData = insertCommunityPostSchema.parse({ ...req.body, userId });
      const post = await storage.createCommunityPost(postData);
      res.json(post);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid post data", errors: error.errors });
      } else {
        console.error("Error creating community post:", error);
        res.status(500).json({ message: "Failed to create community post" });
      }
    }
  });

  app.post('/api/community/:id/upvote', async (req, res) => {
    try {
      const { id } = req.params;
      const post = await storage.upvoteCommunityPost(id);
      res.json(post);
    } catch (error) {
      console.error("Error upvoting post:", error);
      res.status(500).json({ message: "Failed to upvote post" });
    }
  });

  app.post('/api/community/:id/support', async (req, res) => {
    try {
      const { id } = req.params;
      const { emoji } = req.body;
      const post = await storage.addSupportEmoji(id, emoji);
      res.json(post);
    } catch (error) {
      console.error("Error adding support emoji:", error);
      res.status(500).json({ message: "Failed to add support emoji" });
    }
  });

  // Progress reports routes
  app.get('/api/reports', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const reports = await storage.getUserProgressReports(userId);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching progress reports:", error);
      res.status(500).json({ message: "Failed to fetch progress reports" });
    }
  });

  app.post('/api/reports/generate', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Generate automated report based on user's recent activity
      const journalEntries = await storage.getUserJournalEntries(userId);
      const milestones = await storage.getUserTimelineMilestones(userId);
      const latestReport = await storage.getLatestProgressReport(userId);
      
      const weekNumber = latestReport ? latestReport.weekNumber + 1 : 1;
      const recentEntries = journalEntries.slice(0, 7); // Last 7 entries
      const completedMilestones = milestones.filter(m => m.isCompleted);
      
      // Calculate mood trend
      const moodValues = recentEntries.map(e => e.moodIntensity);
      const avgMood = moodValues.length > 0 ? moodValues.reduce((a, b) => a + b, 0) / moodValues.length : 5;
      const overallMood = avgMood >= 7 ? '😊' : avgMood >= 4 ? '😐' : '😔';
      
      const reportData = insertProgressReportSchema.parse({
        userId,
        title: `Grief Journey Progress - Week ${weekNumber} 🌈`,
        weekNumber,
        overallMood,
        moodTrend: avgMood >= 6 ? 'improving' : avgMood >= 4 ? 'stable' : 'declining',
        journalEntriesCount: recentEntries.length,
        milestonesCompleted: completedMilestones.length,
        communityInteractions: 0, // Could be calculated based on posts/reactions
        insights: `This week you've been ${avgMood >= 6 ? 'making positive progress' : avgMood >= 4 ? 'maintaining steady progress' : 'facing some challenges'} in your healing journey. ${recentEntries.length > 0 ? 'Keep journaling to track your emotions.' : 'Consider writing more journal entries to better understand your feelings.'} 💙✨`,
      });
      
      const report = await storage.createProgressReport(reportData);
      res.json(report);
    } catch (error) {
      console.error("Error generating progress report:", error);
      res.status(500).json({ message: "Failed to generate progress report" });
    }
  });

  // Crisis resources routes - PUBLIC for universal access
  app.get('/api/crisis-resources', async (req, res) => {
    try {
      const { category } = req.query;
      const resources = category 
        ? await storage.getCrisisResourcesByCategory(category as string)
        : await storage.getCrisisResources();
      res.json(resources);
    } catch (error) {
      console.error("Error fetching crisis resources:", error);
      res.status(500).json({ message: "Failed to fetch crisis resources" });
    }
  });

  // Memorial routes
  app.get("/api/memorials", requireAuth, async (req: any, res) => {
    try {
      const memorials = await storage.getUserMemorials(req.session.userId);
      res.json(memorials);
    } catch (error) {
      console.error("Error fetching memorials:", error);
      res.status(500).json({ message: "Failed to fetch memorials" });
    }
  });

  app.post("/api/memorials", requireAuth, async (req: any, res) => {
    try {
      const memorial = await storage.createMemorial({ ...req.body, userId: req.session.userId });
      res.status(201).json(memorial);
    } catch (error) {
      console.error("Error creating memorial:", error);
      res.status(500).json({ message: "Failed to create memorial" });
    }
  });

  app.get("/api/memorials/:id/memories", requireAuth, async (req, res) => {
    try {
      const memories = await storage.getMemorialMemories(req.params.id);
      res.json(memories);
    } catch (error) {
      console.error("Error fetching memorial memories:", error);
      res.status(500).json({ message: "Failed to fetch memories" });
    }
  });

  app.post("/api/memorials/memories", requireAuth, async (req, res) => {
    try {
      const memory = await storage.createMemorialMemory(req.body);
      res.status(201).json(memory);
    } catch (error) {
      console.error("Error creating memorial memory:", error);
      res.status(500).json({ message: "Failed to create memory" });
    }
  });

  // Daily check-in routes
  app.get("/api/check-ins", requireAuth, async (req: any, res) => {
    try {
      const checkIns = await storage.getUserDailyCheckIns(req.session.userId);
      res.json(checkIns);
    } catch (error) {
      console.error("Error fetching check-ins:", error);
      res.status(500).json({ message: "Failed to fetch check-ins" });
    }
  });

  app.get("/api/check-ins/:date", requireAuth, async (req: any, res) => {
    try {
      const checkIn = await storage.getDailyCheckIn(req.session.userId, new Date(req.params.date));
      if (checkIn) {
        res.json(checkIn);
      } else {
        res.status(404).json({ message: "Check-in not found for this date" });
      }
    } catch (error) {
      console.error("Error fetching check-in:", error);
      res.status(500).json({ message: "Failed to fetch check-in" });
    }
  });

  app.post("/api/check-ins", requireAuth, async (req: any, res) => {
    try {
      const checkIn = await storage.createDailyCheckIn({ ...req.body, userId: req.session.userId });
      res.status(201).json(checkIn);
    } catch (error) {
      console.error("Error creating check-in:", error);
      res.status(500).json({ message: "Failed to create check-in" });
    }
  });

  app.put("/api/check-ins/:id", requireAuth, async (req, res) => {
    try {
      const checkIn = await storage.updateDailyCheckIn(req.params.id, req.body);
      res.json(checkIn);
    } catch (error) {
      console.error("Error updating check-in:", error);
      res.status(500).json({ message: "Failed to update check-in" });
    }
  });

  // Mindfulness routes
  app.get("/api/mindfulness/exercises", async (req, res) => {
    try {
      const exercises = await storage.getMindfulnessExercises();
      res.json(exercises);
    } catch (error) {
      console.error("Error fetching mindfulness exercises:", error);
      res.status(500).json({ message: "Failed to fetch exercises" });
    }
  });

  app.get("/api/mindfulness/sessions", requireAuth, async (req: any, res) => {
    try {
      const sessions = await storage.getUserMindfulnessSessions(req.session.userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching mindfulness sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.post("/api/mindfulness/sessions", requireAuth, async (req: any, res) => {
    try {
      const session = await storage.createMindfulnessSession({ ...req.body, userId: req.session.userId });
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating mindfulness session:", error);
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  // Goals routes
  app.get("/api/goals", requireAuth, async (req: any, res) => {
    try {
      const goals = await storage.getUserHealingGoals(req.session.userId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ message: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", requireAuth, async (req: any, res) => {
    try {
      const goal = await storage.createHealingGoal({ ...req.body, userId: req.session.userId });
      res.status(201).json(goal);
    } catch (error) {
      console.error("Error creating goal:", error);
      res.status(500).json({ message: "Failed to create goal" });
    }
  });

  app.put("/api/goals/:id/complete", requireAuth, async (req, res) => {
    try {
      const goal = await storage.completeHealingGoal(req.params.id);
      res.json(goal);
    } catch (error) {
      console.error("Error completing goal:", error);
      res.status(500).json({ message: "Failed to complete goal" });
    }
  });

  app.delete("/api/goals/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteHealingGoal(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting goal:", error);
      res.status(500).json({ message: "Failed to delete goal" });
    }
  });

  // Education routes  
  app.get("/api/education", async (req, res) => {
    try {
      const { category } = req.query;
      const articles = category 
        ? await storage.getGriefEducationByCategory(category as string)
        : await storage.getGriefEducationArticles();
      res.json(articles);
    } catch (error) {
      console.error("Error fetching education articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.get("/api/education/progress", requireAuth, async (req: any, res) => {
    try {
      const progress = await storage.getUserEducationProgress(req.session.userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching education progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.post("/api/education/:id/read", requireAuth, async (req: any, res) => {
    try {
      const progress = await storage.markEducationAsRead(req.session.userId, req.params.id, req.body.rating);
      res.status(201).json(progress);
    } catch (error) {
      console.error("Error marking education as read:", error);
      res.status(500).json({ message: "Failed to mark as read" });
    }
  });

  // Support buddies routes
  app.get("/api/support-buddies", requireAuth, async (req: any, res) => {
    try {
      const buddies = await storage.getUserSupportBuddies(req.session.userId);
      res.json(buddies);
    } catch (error) {
      console.error("Error fetching support buddies:", error);
      res.status(500).json({ message: "Failed to fetch buddies" });
    }
  });

  app.post("/api/support-buddies/match", requireAuth, async (req: any, res) => {
    try {
      const { stage } = req.body;
      const existingBuddy = await storage.findSupportBuddy(req.session.userId, stage);
      
      if (existingBuddy) {
        // Match with existing buddy
        const updatedBuddy = await storage.updateSupportBuddyStatus(existingBuddy.id, "active");
        res.json({ matched: true, buddy: updatedBuddy });
      } else {
        // Create new pending request
        const newBuddy = await storage.createSupportBuddy({
          userId1: req.session.userId,
          userId2: "", // Will be filled when matched
          matchedStage: stage,
        });
        res.json({ matched: false, buddy: newBuddy });
      }
    } catch (error) {
      console.error("Error matching support buddy:", error);
      res.status(500).json({ message: "Failed to match buddy" });
    }
  });

  app.get("/api/support-buddies/:id/messages", requireAuth, async (req, res) => {
    try {
      const messages = await storage.getBuddyMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching buddy messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/support-buddies/messages", requireAuth, async (req: any, res) => {
    try {
      const message = await storage.createBuddyMessage({ ...req.body, senderId: req.session.userId });
      res.status(201).json(message);
    } catch (error) {
      console.error("Error sending buddy message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Enhanced community routes for discussion threads
  app.get("/api/discussions", async (req, res) => {
    try {
      const { category } = req.query;
      const threads = category 
        ? await storage.getDiscussionThreadsByCategory(category as string)
        : await storage.getDiscussionThreads();
      res.json(threads);
    } catch (error) {
      console.error("Error fetching discussion threads:", error);
      res.status(500).json({ message: "Failed to fetch discussions" });
    }
  });

  app.get("/api/discussions/:id/responses", async (req, res) => {
    try {
      const responses = await storage.getThreadResponses(req.params.id);
      res.json(responses);
    } catch (error) {
      console.error("Error fetching thread responses:", error);
      res.status(500).json({ message: "Failed to fetch responses" });
    }
  });

  app.post("/api/discussions/:id/responses", requireAuth, async (req: any, res) => {
    try {
      const response = await storage.createThreadResponse({ 
        ...req.body, 
        threadId: req.params.id, 
        userId: req.session.userId 
      });
      res.status(201).json(response);
    } catch (error) {
      console.error("Error creating thread response:", error);
      res.status(500).json({ message: "Failed to create response" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
