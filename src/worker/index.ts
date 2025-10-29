import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";

const app = new Hono<{ Bindings: Env }>();

// CORS middleware
app.use('*', cors({
  origin: (origin) => origin || '*',
  credentials: true,
}));

// Authentication routes
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: (c.env as any).MOCHA_USERS_SERVICE_API_URL,
    apiKey: (c.env as any).MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: (c.env as any).MOCHA_USERS_SERVICE_API_URL,
    apiKey: (c.env as any).MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  // Get or create user profile
  const profile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  ).bind(user.id).first();

  if (!profile) {
    // Check if this is the admin email
    const isAdmin = user.email === 'billyloomisghost@gmail.com' ? 1 : 0;
    
    await c.env.DB.prepare(
      "INSERT INTO user_profiles (user_id, is_admin) VALUES (?, ?)"
    ).bind(user.id, isAdmin).run();
    
    const newProfile = await c.env.DB.prepare(
      "SELECT * FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();
    
    return c.json({ ...user, profile: newProfile });
  }

  return c.json({ ...user, profile });
});

app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: (c.env as any).MOCHA_USERS_SERVICE_API_URL,
      apiKey: (c.env as any).MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// User profile routes
app.put("/api/profile", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const { rpName, characterOrigin, password } = await c.req.json();

  // Simple password hashing (in production, use bcrypt or similar)
  const passwordHash = password ? btoa(password) : null;

  await c.env.DB.prepare(
    "UPDATE user_profiles SET rp_name = ?, character_origin = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
  ).bind(rpName, characterOrigin, passwordHash, user.id).run();

  return c.json({ success: true });
});

// Chat routes
app.get("/api/chat/:channel", authMiddleware, async (c) => {
  const channel = c.req.param('channel');
  const { results } = await c.env.DB.prepare(
    "SELECT cm.*, up.rp_name FROM chat_messages cm LEFT JOIN user_profiles up ON cm.author_user_id = up.user_id WHERE channel_type = ? ORDER BY created_at DESC LIMIT 50"
  ).bind(channel).all();

  return c.json(results.reverse());
});

app.post("/api/chat/:channel", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const channel = c.req.param('channel');
  const { content, fileUrl, fileName, fileType } = await c.req.json();

  await c.env.DB.prepare(
    "INSERT INTO chat_messages (content, author_user_id, channel_type, file_url, file_name, file_type) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(content, user.id, channel, fileUrl || null, fileName || null, fileType || null).run();

  return c.json({ success: true });
});

// Posts routes
app.get("/api/posts", authMiddleware, async (c) => {
  const isRp = c.req.query('rp') === 'true';
  const { results } = await c.env.DB.prepare(
    "SELECT p.*, up.rp_name FROM posts p LEFT JOIN user_profiles up ON p.author_user_id = up.user_id WHERE is_rp = ? ORDER BY created_at DESC LIMIT 20"
  ).bind(isRp ? 1 : 0).all();

  return c.json(results);
});

app.post("/api/posts", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const { content, isRp, fileUrl, fileName, fileType } = await c.req.json();

  await c.env.DB.prepare(
    "INSERT INTO posts (content, author_user_id, is_rp, file_url, file_name, file_type) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(content, user.id, isRp ? 1 : 0, fileUrl || null, fileName || null, fileType || null).run();

  return c.json({ success: true });
});

// Admin routes
app.get("/api/admin/users", authMiddleware, async (c) => {
  const currentUser = c.get("user");
  if (!currentUser) {
    return c.json({ error: "User not found" }, 401);
  }
  const currentProfile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  ).bind(currentUser.id).first();

  if (!currentProfile?.is_admin) {
    return c.json({ error: "Unauthorized" }, 403);
  }

  const { results } = await c.env.DB.prepare(
    "SELECT up.*, 'fake-email@example.com' as email FROM user_profiles up ORDER BY created_at DESC"
  ).all();

  return c.json(results);
});

app.put("/api/admin/users/:userId", authMiddleware, async (c) => {
  const currentUser = c.get("user");
  if (!currentUser) {
    return c.json({ error: "User not found" }, 401);
  }
  const currentProfile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  ).bind(currentUser.id).first();

  if (!currentProfile?.is_admin) {
    return c.json({ error: "Unauthorized" }, 403);
  }

  const userId = c.req.param('userId');
  const { isBanned, warningCount, isAdmin } = await c.req.json();

  await c.env.DB.prepare(
    "UPDATE user_profiles SET is_banned = ?, warning_count = ?, is_admin = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
  ).bind(isBanned ? 1 : 0, warningCount, isAdmin ? 1 : 0, userId).run();

  return c.json({ success: true });
});

// Announcements routes
app.get("/api/announcements", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT a.*, up.rp_name FROM announcements a LEFT JOIN user_profiles up ON a.author_user_id = up.user_id ORDER BY created_at DESC LIMIT 10"
  ).all();

  return c.json(results);
});

app.post("/api/announcements", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const profile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  ).bind(user.id).first();

  if (!profile?.is_admin) {
    return c.json({ error: "Unauthorized" }, 403);
  }

  const { title, content } = await c.req.json();

  await c.env.DB.prepare(
    "INSERT INTO announcements (title, content, author_user_id) VALUES (?, ?, ?)"
  ).bind(title, content, user!.id).run();

  return c.json({ success: true });
});

// File upload routes
app.post("/api/upload", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }

  const formData = await c.req.formData();
  const file = formData.get('file') as File;
  
  if (!file) {
    return c.json({ error: "No file provided" }, 400);
  }

  // Generate unique filename
  const timestamp = Date.now();
  const extension = file.name.split('.').pop();
  const fileName = `${timestamp}-${Math.random().toString(36).substring(2)}.${extension}`;
  const key = `uploads/${user.id}/${fileName}`;

  try {
    // Upload to R2
    await c.env.R2_BUCKET.put(key, file.stream(), {
      httpMetadata: {
        contentType: file.type,
        contentDisposition: `inline; filename="${file.name}"`,
      },
    });

    return c.json({
      url: `/api/files/${key}`,
      fileName: file.name,
      fileType: file.type,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return c.json({ error: "Upload failed" }, 500);
  }
});

app.get("/api/files/*", async (c) => {
  const key = c.req.path.replace('/api/files/', '');
  
  try {
    const object = await c.env.R2_BUCKET.get(key);
    if (!object) {
      return c.json({ error: "File not found" }, 404);
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    
    return c.body(object.body, { headers });
  } catch (error) {
    console.error('File retrieval error:', error);
    return c.json({ error: "File retrieval failed" }, 500);
  }
});

// Enhanced admin routes
app.delete("/api/admin/users/:userId", authMiddleware, async (c) => {
  const currentUser = c.get("user");
  if (!currentUser) {
    return c.json({ error: "User not found" }, 401);
  }
  const currentProfile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  ).bind(currentUser.id).first();

  if (!currentProfile?.is_admin) {
    return c.json({ error: "Unauthorized" }, 403);
  }

  const userId = c.req.param('userId');
  
  // Delete user's posts, messages, and profile
  await c.env.DB.prepare("DELETE FROM chat_messages WHERE author_user_id = ?").bind(userId).run();
  await c.env.DB.prepare("DELETE FROM posts WHERE author_user_id = ?").bind(userId).run();
  await c.env.DB.prepare("DELETE FROM announcements WHERE author_user_id = ?").bind(userId).run();
  await c.env.DB.prepare("DELETE FROM user_profiles WHERE user_id = ?").bind(userId).run();

  return c.json({ success: true });
});

export default app;
