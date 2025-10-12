import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import connectMongoDB from "@/libs/mongodb";
import User from "@/models/users";

export default NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      // ADD THIS: Request calendar permissions
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: [
            "openid",
            "email",
            "profile",
            "https://www.googleapis.com/auth/calendar.readonly",
            "https://www.googleapis.com/auth/calendar.events",
          ].join(" "),
        },
      },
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

      // ADD THIS: Pass the access token to the session
      session.accessToken = token.accessToken;
      session.error = token.error;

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

        // ADD THIS: Store access token and refresh token
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.accessTokenExpires = account.expires_at * 1000;
      }

      // ADD THIS: Return token if not expired
      if (Date.now() < token.accessTokenExpires) {
        return token;
      }

      // ADD THIS: Try to refresh expired token
      return await refreshAccessToken(token);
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

// ADD THIS FUNCTION: To refresh expired tokens
async function refreshAccessToken(token) {
  try {
    const url =
      "https://oauth2.googleapis.com/token?" +
      new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
      });

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      method: "POST",
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing access token", error);
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}
