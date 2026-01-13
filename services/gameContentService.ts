import { GoogleGenAI, Type } from "@google/genai";
import { SocialProfile, PhishingEmail } from "../types";

// Fallback data in case Gemini is not available or fails
const FALLBACK_PROFILES: SocialProfile[] = [
  {
    id: '1',
    name: "Sarah Jenkins",
    avatar: "https://picsum.photos/seed/sarah/200",
    bio: "Love travel and coffee! ✈️☕️",
    mutualFriends: 45,
    accountAgeMonths: 36,
    isFake: false,
    redFlags: []
  },
  {
    id: '2',
    name: "Crypto King Support",
    avatar: "https://picsum.photos/seed/crypto/200",
    bio: "Official support for all your crypto needs. DM for wallet validation.",
    mutualFriends: 0,
    accountAgeMonths: 1,
    isFake: true,
    redFlags: ["No mutual friends", "Suspicious username", "Asking for DMs regarding financial info"]
  },
  {
    id: '3',
    name: "John Doe",
    avatar: "https://picsum.photos/seed/john/200",
    bio: "Just a regular guy.",
    mutualFriends: 2,
    accountAgeMonths: 0,
    isFake: true,
    redFlags: ["Generic name", "New account", "Generic bio", "Stock photo avatar"]
  },
  {
    id: '4',
    name: "Dr. Emily Al Maktoum",
    avatar: "https://picsum.photos/seed/emily/200",
    bio: "Professor at Dubai University. Researcher in AI.",
    mutualFriends: 12,
    accountAgeMonths: 60,
    isFake: false,
    redFlags: []
  }
];

const FALLBACK_EMAILS: PhishingEmail[] = [
  {
    id: '1',
    sender: "security@google-alerts-verify.com",
    subject: "URGENT: Your account has been compromised",
    body: "We detected a login from an unknown device. Click below to verify your identity immediately or your account will be deleted.",
    isPhishing: true,
    linkUrl: "http://verify-google-login-now.com"
  },
  {
    id: '2',
    sender: "newsletter@techweekly.com",
    subject: "This Week's Top Tech News",
    body: "Here is your weekly digest of the latest technology trends in Dubai. Check out the full article on our website.",
    isPhishing: false,
    linkUrl: "https://techweekly.com/digest/nov-2024"
  },
  {
    id: '3',
    sender: "hr-department@company-internal.net",
    subject: "Update Employee Info",
    body: "Please log in to the HR portal to update your emergency contact details before the end of the day.",
    isPhishing: true,
    linkUrl: "http://hr-portal-login-secure.net"
  },
  {
    id: '4',
    sender: "mom@gmail.com",
    subject: "Recipe for tonight",
    body: "Hi honey, here is the recipe I told you about. Let me know how it turns out! Love, Mom.",
    isPhishing: false,
    linkUrl: "https://cooking-blog.com/recipes/pasta"
  },
  {
    id: '5',
    sender: "ceo@urgency-request.com",
    subject: "Wire Transfer Needed ASAP",
    body: "I am in a meeting and can't talk. Please process a wire transfer of $50,000 to this vendor immediately. It is critical.",
    isPhishing: true,
    linkUrl: "mailto:ceo@urgency-request.com"
  }
];

export const generateSocialProfiles = async (count: number = 5): Promise<SocialProfile[]> => {
  try {
    if (!process.env.API_KEY) {
      console.warn("No API Key found, using fallback profiles");
      return FALLBACK_PROFILES;
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate ${count} social media profiles for a cybersecurity educational game. 
      Mix of safe/real profiles and fake/scammer profiles. 
      For fake profiles, include subtle hints (no mutuals, very new account, suspicious bio).
      Context is Dubai/Middle East region mixed with international.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              bio: { type: Type.STRING },
              mutualFriends: { type: Type.INTEGER },
              accountAgeMonths: { type: Type.INTEGER },
              isFake: { type: Type.BOOLEAN },
              redFlags: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      // Add avatars client-side since AI doesn't generate images here
      return data.map((profile: any, index: number) => ({
        ...profile,
        avatar: `https://picsum.photos/seed/${profile.id + index}/200`
      }));
    }
    return FALLBACK_PROFILES;

  } catch (e) {
    console.error("Gemini generation failed", e);
    return FALLBACK_PROFILES;
  }
};

export const generatePhishingEmails = async (count: number = 10): Promise<PhishingEmail[]> => {
  try {
    if (!process.env.API_KEY) {
      return FALLBACK_EMAILS;
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate ${count} emails for a "Spam or Ham" cybersecurity game. 
      Mix of "Ham" (Safe/Legitimate) emails and "Phishing" (Spam/Malicious) emails.
      
      For Phishing emails:
      - Use urgency, threats, or too-good-to-be-true offers.
      - Suspicious sender domains or mismatched links.
      
      For Ham emails:
      - Normal newsletters, receipts, family chats, or work updates.
      - Safe domains and matching links.

      Context: Corporate or Personal inbox simulation.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              sender: { type: Type.STRING },
              subject: { type: Type.STRING },
              body: { type: Type.STRING },
              isPhishing: { type: Type.BOOLEAN },
              linkUrl: { type: Type.STRING }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return FALLBACK_EMAILS;
  } catch (e) {
    console.error("Gemini generation failed", e);
    return FALLBACK_EMAILS;
  }
};