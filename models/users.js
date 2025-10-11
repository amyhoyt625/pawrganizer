import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  // Google OAuth fields
  googleId: {
    type: String,
    required: true,
    unique: true,
  },

  // Basic user info from Google
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  picture: {
    type: String,
    default: null,
  },

  // App-specific fields
  favoriteClubs: [
    {
      clubId: {
        type: Schema.Types.ObjectId,
        ref: "Club",
      },
      clubName: String,
      addedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
});

// Instance methods
userSchema.methods.updateLastLogin = async function () {
  this.lastLogin = new Date();
  return this.save();
};

userSchema.methods.addFavoriteClub = async function (clubId, clubName) {
  const existingClub = this.favoriteClubs.find(
    (club) => club.clubId.toString() === clubId.toString()
  );

  if (!existingClub) {
    this.favoriteClubs.push({
      clubId,
      clubName,
      addedAt: new Date(),
    });
    return this.save();
  }
  return this;
};

userSchema.methods.removeFavoriteClub = async function (clubId) {
  this.favoriteClubs = this.favoriteClubs.filter(
    (club) => club.clubId.toString() !== clubId.toString()
  );
  return this.save();
};

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
