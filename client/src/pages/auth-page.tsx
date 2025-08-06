import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

export default function AuthPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'auth' | 'verify'>('auth');
  const [authType, setAuthType] = useState<'email' | 'mobile'>('email');
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const { toast } = useToast();

  const handleSendOTP = async () => {
    if (!contact.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter your email or mobile number",
        variant: "destructive",
      });
      return;
    }

    // Validate mobile number format (more flexible for international numbers)
    if (authType === 'mobile') {
      const cleanNumber = contact.trim().replace(/[\s\-\(\)]/g, ''); // Remove spaces, dashes, parentheses
      const mobileRegex = /^\+[1-9]\d{7,15}$/; // More flexible: 8-16 total digits after country code
      if (!mobileRegex.test(cleanNumber)) {
        toast({
          title: "Invalid Mobile Number",
          description: "Please enter a valid mobile number with country code. Examples: +1234567890, +447123456789, +919876543210",
          variant: "destructive",
        });
        return;
      }
      // Use cleaned number for API call
      setContact(cleanNumber);
    }

    // Validate email format
    if (authType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contact.trim())) {
        toast({
          title: "Invalid Email",
          description: "Please enter a valid email address",
          variant: "destructive",
        });
        return;
      }
    }

    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/send-otp", {
        type: authType,
        contact: cleanNumber || contact.trim(),
        purpose: 'login'
      });
      
      const data = await response.json();
      
      setStep('verify');
      toast({
        title: "OTP Sent Successfully",
        description: `Verification code: ${data.otp || 'Check console logs'}`,
        duration: 10000, // Show longer so user can see the code
      });
      
      // Also show OTP prominently for universal access
      if (data.otp) {
        console.log(`🔑 YOUR OTP CODE: ${data.otp}`);
      }
    } catch (error) {
      toast({
        title: "Failed to Send OTP",
        description: "Please check your information and try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim() || otp.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter the 6-digit code we sent you",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/auth/verify-otp", {
        type: authType,
        contact: contact.trim(),
        otp: otp.trim(),
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
      });
      
      toast({
        title: "Welcome to Healing Journey",
        description: "You've been successfully authenticated",
      });
      
      // Redirect to home page
      window.location.href = '/';
    } catch (error: any) {
      toast({
        title: "Verification Failed",
        description: error.message || "Please check your OTP and try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (step === 'verify') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="glass-card border-0">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl serene-text">
                Verify Your {authType === 'email' ? 'Email' : 'Mobile'} 🌿
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center text-muted-foreground">
                We sent a 6-digit code to<br />
                <span className="font-medium">{authType === 'mobile' ? `Mobile: ${contact}` : `Email: ${contact}`}</span>
                <div className="text-xs mt-2 space-y-1">
                  <div className="text-emerald-600">
                    {authType === 'mobile' ? '📱 Check SMS or console logs' : '📧 Check email or console logs'}
                  </div>
                  <div className="text-amber-600 font-medium">
                    The OTP code was also displayed in the success message above
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Verification Code</Label>
                <Input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="text-center text-lg tracking-widest"
                />
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>First Name (Optional)</Label>
                  <Input
                    placeholder="How should we address you?"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Last Name (Optional)</Label>
                  <Input
                    placeholder="Your last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <Button
                onClick={handleVerifyOTP}
                disabled={isLoading || !otp.trim()}
                className="w-full serene-gradient text-white"
              >
                {isLoading ? 'Verifying...' : 'Verify & Continue'}
              </Button>

              <div className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => setStep('auth')}
                  className="text-sm"
                >
                  ← Back to authentication
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold serene-text mb-2">
              Welcome to Healing Journey 🌿
            </h1>
            <p className="text-muted-foreground">
              Enter your details to begin your healing path
            </p>
          </div>

          <Card className="glass-card border-0">
            <CardContent className="p-6">
              <Tabs value={authType} onValueChange={(v) => setAuthType(v as 'email' | 'mobile')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="email">Email</TabsTrigger>
                  <TabsTrigger value="mobile">Mobile</TabsTrigger>
                </TabsList>
                
                <TabsContent value="email" className="space-y-4 mt-6">
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="mobile" className="space-y-4 mt-6">
                  <div className="space-y-2">
                    <Label>Mobile Number</Label>
                    <Input
                      type="tel"
                      placeholder="+1234567890 (any country)"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                    />
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div>Examples: +1234567890 (US), +447123456789 (UK), +919876543210 (India)</div>
                      <div>Include country code, spaces and dashes will be removed automatically</div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <Button
                onClick={handleSendOTP}
                disabled={isLoading || !contact.trim()}
                className="w-full mt-6 serene-gradient text-white"
              >
                {isLoading ? 'Sending OTP...' : `Send Verification Code`}
              </Button>
            </CardContent>
          </Card>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            By continuing, you agree to our gentle community guidelines focused on healing and support
          </div>
        </motion.div>
      </div>

      {/* Right side - Hero */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-8 serene-gradient">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-center text-white"
        >
          <div className="text-6xl mb-6">🌿</div>
          <h2 className="text-3xl font-bold mb-4">
            A Safe Space for Healing
          </h2>
          <p className="text-lg opacity-90 max-w-md">
            Join thousands who have found comfort and support in our gentle community dedicated to healing and hope.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-2xl mb-2">🌍</div>
              <div>Global Access</div>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-2xl mb-2">📧</div>
              <div>Email & Mobile</div>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-2xl mb-2">🔒</div>
              <div>Secure OTP</div>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-2xl mb-2">🕊️</div>
              <div>Universal Support</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}