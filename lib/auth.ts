// ============================================
// 9. lib/auth.ts
// ============================================
import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { getServerSession } from 'next-auth';
import dbConnect from './mongodb';
import User from './models/User';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      const allowedEmails = process.env.ALLOWED_EMAILS?.split(',') || [];
      
      if (!user.email || !allowedEmails.includes(user.email)) {
        return false;
      }

      await dbConnect();
      
      const existingUser = await User.findOne({ email: user.email });
      
      if (!existingUser) {
        await User.create({
          email: user.email,
          name: user.name,
          image: user.image,
          role: 'user',
        });
      } else {
        existingUser.lastLogin = new Date();
        await existingUser.save();
      }

      return true;
    },
    async session({ session, token }) {
      if (session.user) {
        await dbConnect();
        const dbUser = await User.findOne({ email: session.user.email });
        if (dbUser) {
          session.user.id = dbUser._id.toString();
          session.user.role = dbUser.role;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: '/',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

// Export getSession function as default
export default async function getSession() {
  return await getServerSession(authOptions);
}

// Also export as named export if needed
export { getSession };