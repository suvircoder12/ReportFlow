import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertJournalEntrySchema, insertTimelineMilestoneSchema, insertCommunityPostSchema, insertProgressReportSchema } from "@shared/schema";
import { ZodError } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Journal routes
  app.get('/api/journal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getUserJournalEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching journal entries:", error);
      res.status(500).json({ message: "Failed to fetch journal entries" });
    }
  });

  app.post('/api/journal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  app.put('/api/journal/:id', isAuthenticated, async (req: any, res) => {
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

  app.delete('/api/journal/:id', isAuthenticated, async (req: any, res) => {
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

  app.post('/api/timeline', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  app.put('/api/timeline/:id/complete', isAuthenticated, async (req: any, res) => {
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

  app.post('/api/community', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app.get('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reports = await storage.getUserProgressReports(userId);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching progress reports:", error);
      res.status(500).json({ message: "Failed to fetch progress reports" });
    }
  });

  app.post('/api/reports/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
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

  const httpServer = createServer(app);
  return httpServer;
}
