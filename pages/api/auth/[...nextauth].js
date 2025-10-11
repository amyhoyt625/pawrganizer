import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import connectMongoDB from "@/libs/mongodb";
import User from "@/models/users";

export default NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  callbacks: {
    async signIn({ user, account, profile }) {
      if (account.provider === "google") {
        try {
          await connectMongoDB();

          // Check if user exists
          let dbUser = await User.findOne({ email: user.email });

          if (dbUser) {
            // Update existing user
            dbUser.lastLogin = new Date();
            dbUser.name = user.name;
            dbUser.picture = user.image;
            await dbUser.save();
          } else {
            // Create new user from Google profile
            dbUser = await User.create({
              googleId: profile.sub,
              email: user.email,
              name: user.name,
              picture: user.image,
              favoriteClubs: [],
              createdAt: new Date(),
              lastLogin: new Date(),
            });
          }

          return true;
        } catch (error) {
          console.log("Error saving user from Google:", error);
          return false;
        }
      }
      return true;
    },

    async session({ session, token }) {
      if (session?.user?.email) {
        try {
          await connectMongoDB();
          const dbUser = await User.findOne({ email: session.user.email });

          if (dbUser) {
            session.user.id = dbUser._id.toString();
            session.user.favoriteClubs = dbUser.favoriteClubs;
          }
        } catch (error) {
          console.log("Error fetching user data:", error);
        }
      }

      return session;
    },

    async jwt({ token, user, account, profile }) {
      // Initial sign in
      if (account && user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
        token.googleId = profile.sub;
      }

      return token;
    },
  },

  pages: {
    signIn: "/login", // Custom login page
    error: "/auth/error", // Error page
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.NEXTAUTH_SECRET,
});
