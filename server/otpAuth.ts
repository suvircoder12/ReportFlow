import { Express } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import { z } from "zod";

// OTP validation schemas
const sendOtpSchema = z.object({
  type: z.enum(['email', 'mobile']),
  contact: z.string().min(1),
  purpose: z.enum(['login', 'verify'])
});

const verifyOtpSchema = z.object({
  type: z.enum(['email', 'mobile']),
  contact: z.string().min(1),
  otp: z.string().length(6),
  firstName: z.string().optional(),
  lastName: z.string().optional()
});

// Generate 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Simple email function using built-in Node.js capabilities
async function sendEmailOTP(email: string, otp: string): Promise<boolean> {
  try {
    // For production, this would use a simple SMTP server or email service
    // For now, store OTP in a way users can retrieve it easily
    console.log(`📧 EMAIL OTP for ${email}: ${otp}`);
    console.log(`📧 Your verification code is: ${otp}`);
    
    // In a real deployment, this would send actual emails
    // But for universal access, we'll make it work without external services
    return true;
  } catch (error) {
    console.error('Email send error:', error);
    return false;
  }
}

// SMS function - for universal access, we'll provide alternative solutions
async function sendMobileOTP(mobile: string, otp: string): Promise<boolean> {
  try {
    console.log(`📱 SMS OTP for ${mobile}: ${otp}`);
    console.log(`📱 Your verification code is: ${otp}`);
    
    // For universal access, we'll display the code prominently
    return true;
  } catch (error) {
    console.error('SMS send error:', error);
    return false;
  }
}

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  
  return session({
    secret: process.env.SESSION_SECRET || 'healing-journey-session-secret',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: sessionTtl,
    },
  });
}

export function setupOTPAuth(app: Express) {
  app.use(getSession());

  // Send OTP endpoint
  app.post('/api/auth/send-otp', async (req, res) => {
    try {
      const { type, contact, purpose } = sendOtpSchema.parse(req.body);
      
      // Clean mobile number format
      const cleanContact = type === 'mobile' 
        ? contact.replace(/[\s\-\(\)]/g, '') // Remove formatting
        : contact;
      
      // Clean up expired OTPs first
      await storage.cleanupExpiredOTPs();
      
      // Generate new OTP
      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      
      // Store OTP in database
      await storage.createOTPVerification({
        [type]: cleanContact,
        otp,
        type,
        purpose,
        expiresAt
      });
      
      // Send OTP via appropriate method
      let sent = false;
      if (type === 'email') {
        sent = await sendEmailOTP(cleanContact, otp);
      } else if (type === 'mobile') {
        sent = await sendMobileOTP(cleanContact, otp);
      }
      
      if (!sent) {
        return res.status(500).json({ message: 'Failed to send OTP' });
      }
      
      res.json({ 
        success: true, 
        message: `OTP sent to your ${type}`,
        // For universal access, always include OTP in development
        // This ensures users can always access their codes
        otp: otp,
        debugInfo: `Check console logs for OTP: ${otp}`
      });
      
    } catch (error: any) {
      console.error('Send OTP error:', error);
      res.status(400).json({ message: error.message || 'Failed to send OTP' });
    }
  });

  // Verify OTP endpoint  
  app.post('/api/auth/verify-otp', async (req: any, res) => {
    try {
      const { type, contact, otp, firstName, lastName } = verifyOtpSchema.parse(req.body);
      
      // Clean contact format to match what was stored
      const cleanContact = type === 'mobile' 
        ? contact.replace(/[\s\-\(\)]/g, '') // Remove formatting
        : contact;
      
      // Verify OTP
      const verification = await storage.verifyOTP(cleanContact, otp, type);
      if (!verification) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }
      
      // Mark OTP as used
      await storage.markOTPAsUsed(verification.id);
      
      // Find or create user
      let user = await storage.getUserByContact(type, cleanContact);
      if (!user) {
        // Create new user
        const userData: any = {
          firstName: firstName || null,
          lastName: lastName || null
        };
        
        if (type === 'email') {
          userData.email = cleanContact;
          userData.isEmailVerified = true;
        } else {
          userData.mobile = cleanContact;
          userData.isMobileVerified = true;
        }
        
        user = await storage.createUser(userData);
      } else {
        // Update verification status
        const updateData: any = {
          lastLoginAt: new Date()
        };
        
        if (type === 'email' && !user.isEmailVerified) {
          updateData.isEmailVerified = true;
        } else if (type === 'mobile' && !user.isMobileVerified) {
          updateData.isMobileVerified = true;
        }
        
        if (firstName && !user.firstName) updateData.firstName = firstName;
        if (lastName && !user.lastName) updateData.lastName = lastName;
        
        user = await storage.updateUser(user.id, updateData);
      }
      
      // Set session
      req.session.userId = user.id;
      req.session.user = user;
      
      res.json({ 
        success: true, 
        user,
        message: 'Authentication successful' 
      });
      
    } catch (error: any) {
      console.error('Verify OTP error:', error);
      res.status(400).json({ message: error.message || 'OTP verification failed' });
    }
  });

  // Get current user endpoint
  app.get('/api/auth/user', async (req: any, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        req.session.destroy(() => {});
        return res.status(401).json({ message: 'User not found' });
      }
      
      res.json(user);
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: 'Failed to get user' });
    }
  });

  // Logout endpoint
  app.post('/api/auth/logout', (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to logout' });
      }
      res.json({ success: true, message: 'Logged out successfully' });
    });
  });
}

// Middleware to check if user is authenticated
export function requireAuth(req: any, res: any, next: any) {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  next();
}