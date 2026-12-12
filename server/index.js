import "dotenv/config";
import bcrypt from "bcryptjs";
import cors from "cors";
import { randomUUID } from "node:crypto";
import express from "express";
import { mkdirSync } from "node:fs";
import { unlink } from "node:fs/promises";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import multer from "multer";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import Post from "./models/Post.js";
import User from "./models/User.js";

const app = express();
const port = Number(process.env.PORT) || 5000;
const jwtSecret = process.env.JWT_SECRET;
const uploadsDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), "uploads");
const mediaExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

mkdirSync(uploadsDirectory, { recursive: true });

const mediaUpload = multer({
  storage: multer.diskStorage({
    destination: uploadsDirectory,
    filename: (_req, file, callback) => {
      callback(null, `${randomUUID()}${mediaExtensions[file.mimetype]}`);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 4,
    fields: 1,
    fieldSize: 3000,
    parts: 5,
  },
  fileFilter: (_req, file, callback) => {
    if (!Object.hasOwn(mediaExtensions, file.mimetype)) {
      const error = new Error("Choose JPEG, PNG, GIF, or WebP images, or MP4, WebM, or MOV videos.");
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

app.use(cors());
app.use(express.json({ limit: "20kb" }));
app.use("/uploads", express.static(uploadsDirectory, {
  dotfiles: "deny",
  index: false,
  setHeaders: (response) => response.setHeader("X-Content-Type-Options", "nosniff"),
}));

function publicUser(user) {
  const safeUser = user.toObject();
  delete safeUser.passwordHash;
  delete safeUser.__v;
  return { ...safeUser, _id: String(user._id) };
}

function issueToken(user) {
  return jwt.sign({ sub: String(user._id) }, jwtSecret, { expiresIn: "7d" });
}

function handlePostMediaUpload(req, res, next) {
  mediaUpload.array("media", 4)(req, res, (error) => {
    if (!error) {
      return next();
    }
    if (error instanceof multer.MulterError) {
      const message = error.code === "LIMIT_FILE_SIZE"
        ? "Each media file must be 10 MB or smaller."
        : "A post can include up to four media files.";
      return res.status(400).json({ message });
    }
    if (error.status === 400) {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  });
}

async function removeUploadedFiles(files) {
  const results = await Promise.allSettled(files.map((file) => unlink(file.path)));
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Could not remove an unclaimed post upload:", result.reason);
    }
  }
}

async function authenticate(req, res, next) {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please log in to continue." });
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ message: "Your session is no longer valid." });
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Your session has expired. Please log in again." });
    }
    return next(error);
  }
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 });
});

app.get("/api/posts", authenticate, async (_req, res, next) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("author", "name username department")
      .lean();
    return res.json({ posts });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/posts", authenticate, handlePostMediaUpload, async (req, res, next) => {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  const files = req.files || [];
  if (text.length > 500) {
    await removeUploadedFiles(files);
    return res.status(400).json({ message: "Posts can contain up to 500 characters." });
  }
  if (!text && files.length === 0) {
    return res.status(400).json({ message: "Add some text or media before posting." });
  }

  try {
    const post = await Post.create({
      author: req.user._id,
      text,
      media: files.map((file) => ({
        url: `/uploads/${file.filename}`,
        mimeType: file.mimetype,
      })),
    });
    await post.populate("author", "name username department");
    return res.status(201).json({ post });
  } catch (error) {
    await removeUploadedFiles(files);
    return next(error);
  }
});

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const { name, username, email, password, department, year, college } = req.body;
    if (![name, username, email, password, department, year, college].every(
      (value) => typeof value === "string" && value.trim(),
    )) {
      return res.status(400).json({ message: "Please complete all registration fields." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      return res.status(400).json({ message: "Username must be 3-30 letters, numbers, or underscores." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      passwordHash,
      department: department.trim(),
      year: year.trim(),
      college: college.trim(),
    });

    return res.status(201).json({
      message: "Account created successfully.",
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      return res.status(409).json({
        message: field === "username" ? "That username is already taken." : "An account with that email already exists.",
      });
    }
    return next(error);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    if (typeof identifier !== "string" || typeof password !== "string" || !identifier.trim() || !password) {
      return res.status(400).json({ message: "Enter your email/username and password." });
    }

    const normalizedIdentifier = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalizedIdentifier }, { username: normalizedIdentifier }],
    }).select("+passwordHash");

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email/username or password." });
    }

    return res.json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/auth/me", authenticate, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.get("/api/users/discover", authenticate, async (req, res, next) => {
  try {
    const people = await User.find({
      _id: { $ne: req.user._id },
      discoverable: { $ne: false },
    })
      .select("name username department year college bio interests")
      .limit(500)
      .lean();

    const normalize = (value) => String(value || "").trim().toLowerCase();
    const myInterests = new Set((req.user.interests || []).map(normalize));
    const matches = people.map((person) => {
      const sharedInterests = (person.interests || []).filter((interest) => myInterests.has(normalize(interest)));
      const sameCollege = normalize(person.college) === normalize(req.user.college);
      const sameDepartment = normalize(person.department) === normalize(req.user.department);
      const sameYear = normalize(person.year) === normalize(req.user.year);
      const matchScore = sharedInterests.length * 3 + (sameCollege ? 2 : 0) + (sameDepartment ? 2 : 0) + (sameYear ? 1 : 0);
      return {
        ...person,
        sharedInterests,
        sameCollege,
        sameDepartment,
        sameYear,
        matchScore,
      };
    });

    matches.sort((a, b) => b.matchScore - a.matchScore || a.name.localeCompare(b.name));
    return res.json({ people: matches });
  } catch (error) {
    return next(error);
  }
});

app.put("/api/users/me", authenticate, async (req, res, next) => {
  try {
    const editableFields = [
      "name", "username", "email", "department", "year", "college",
      "bio", "dob", "gender", "location", "github", "instagram", "linkedin", "interests", "discoverable",
    ];
    if (Object.hasOwn(req.body, "discoverable") && typeof req.body.discoverable !== "boolean") {
      return res.status(400).json({ message: "Discoverability must be enabled or disabled." });
    }
    for (const field of editableFields) {
      if (Object.hasOwn(req.body, field)) {
        req.user[field] = field === "email" || field === "username"
          ? String(req.body[field]).trim().toLowerCase()
          : req.body[field];
      }
    }
    await req.user.save();
    return res.json({ user: publicUser(req.user) });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      return res.status(409).json({
        message: field === "username" ? "That username is already taken." : "An account with that email already exists.",
      });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Please check your profile details and try again." });
    }
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  void _next;
  console.error(error);
  return res.status(500).json({ message: "An unexpected server error occurred." });
});

if (!process.env.MONGODB_URI || !jwtSecret || jwtSecret.length < 32) {
  throw new Error("Set MONGODB_URI and a JWT_SECRET of at least 32 characters in server/.env.");
}

mongoose.connect(process.env.MONGODB_URI, {
  dbName: process.env.MONGODB_DB || "liko",
})
  .then(() => {
    app.listen(port, () => console.log(`LIKO API listening on http://localhost:${port}`));
  })
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error);
    process.exitCode = 1;
  });
