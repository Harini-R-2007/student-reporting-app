import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("campus_resolve.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'staff')),
    resolved_count INTEGER DEFAULT 0,
    total_resolution_time INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS issues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    status TEXT DEFAULT 'Pending',
    priority TEXT DEFAULT 'Medium',
    user_id INTEGER NOT NULL,
    image_url TEXT,
    votes INTEGER DEFAULT 0,
    sentiment TEXT,
    urgency_score INTEGER DEFAULT 0,
    escalation_level INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS votes (
    user_id INTEGER,
    issue_id INTEGER,
    PRIMARY KEY (user_id, issue_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (issue_id) REFERENCES issues(id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    text TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    issue_id INTEGER NOT NULL,
    author_id INTEGER NOT NULL,
    author_name TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (issue_id) REFERENCES issues(id),
    FOREIGN KEY (author_id) REFERENCES users(id)
  );
`);

// Migration: Add missing columns if they don't exist
const addColumn = (table: string, column: string, type: string) => {
  try {
    db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).run();
  } catch (e) {
    // Column likely already exists
  }
};

addColumn('users', 'resolved_count', 'INTEGER DEFAULT 0');
addColumn('users', 'total_resolution_time', 'INTEGER DEFAULT 0');
addColumn('issues', 'location', 'TEXT NOT NULL DEFAULT "Campus"');
addColumn('issues', 'image_url', 'TEXT');
addColumn('issues', 'votes', 'INTEGER DEFAULT 0');
addColumn('issues', 'sentiment', 'TEXT');
addColumn('issues', 'urgency_score', 'INTEGER DEFAULT 0');
addColumn('issues', 'escalation_level', 'INTEGER DEFAULT 0');
addColumn('issues', 'resolved_at', 'DATETIME');

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Routes
  app.post("/api/register", (req, res) => {
    const { username, password, role } = req.body;
    try {
      const info = db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run(username, password, role);
      const user = db.prepare("SELECT id, username, role FROM users WHERE id = ?").get(info.lastInsertRowid);
      res.json(user);
    } catch (err) {
      res.status(400).json({ error: "Username already exists" });
    }
  });

  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT id, username, role FROM users WHERE username = ? AND password = ?").get(username, password);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // API Routes
  app.get("/api/issues", (req, res) => {
    const { userId, role, sortBy } = req.query;
    
    let query = "SELECT * FROM issues";
    if (role === 'staff') {
      query = "SELECT id, title, description, category, location, status, priority, votes, sentiment, urgency_score, escalation_level, created_at, updated_at, resolved_at FROM issues";
    }

    if (sortBy === 'votes') {
      query += " ORDER BY votes DESC";
    } else {
      query += " ORDER BY created_at DESC";
    }

    const issues = db.prepare(query).all();
    res.json(issues);
  });

  app.post("/api/issues", (req, res) => {
    const { title, description, category, location, user_id, priority, image_url, sentiment, urgency_score } = req.body;
    const info = db.prepare(`
      INSERT INTO issues (title, description, category, location, user_id, priority, image_url, sentiment, urgency_score)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, description, category, location, user_id, priority || 'Medium', image_url, sentiment, urgency_score || 0);
    
    const newIssue = db.prepare("SELECT * FROM issues WHERE id = ?").get(info.lastInsertRowid);
    res.json(newIssue);
  });

  app.post("/api/issues/:id/vote", (req, res) => {
    const { userId } = req.body;
    const { id } = req.params;
    try {
      db.prepare("INSERT INTO votes (user_id, issue_id) VALUES (?, ?)").run(userId, id);
      db.prepare("UPDATE issues SET votes = votes + 1 WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ error: "Already voted" });
    }
  });

  app.patch("/api/issues/:id", (req, res) => {
    const { status, staff_id } = req.body;
    const { id } = req.params;
    
    const issue = db.prepare("SELECT * FROM issues WHERE id = ?").get(id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    if (status === 'Resolved' && issue.status !== 'Resolved') {
      const now = new Date().toISOString();
      const createdAt = new Date(issue.created_at);
      const resolvedAt = new Date(now);
      const diffMinutes = Math.floor((resolvedAt.getTime() - createdAt.getTime()) / 60000);

      db.prepare("UPDATE issues SET status = ?, resolved_at = ?, updated_at = ? WHERE id = ?").run(status, now, now, id);
      
      if (staff_id) {
        db.prepare("UPDATE users SET resolved_count = resolved_count + 1, total_resolution_time = total_resolution_time + ? WHERE id = ?").run(diffMinutes, staff_id);
      }

      // Notify user
      db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(issue.user_id, `Your issue "${issue.title}" has been resolved!`);
    } else {
      db.prepare("UPDATE issues SET status = ?, updated_at = ? WHERE id = ?").run(status, new Date().toISOString(), id);
      db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(issue.user_id, `The status of your issue "${issue.title}" was updated to ${status}.`);
    }

    const updatedIssue = db.prepare("SELECT * FROM issues WHERE id = ?").get(id);
    res.json(updatedIssue);
  });

  app.get("/api/notifications/:userId", (req, res) => {
    const { userId } = req.params;
    const notifications = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20").all(userId);
    res.json(notifications);
  });

  app.post("/api/notifications/:id/read", (req, res) => {
    const { id } = req.params;
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/analytics", (req, res) => {
    const categoryStats = db.prepare("SELECT category, COUNT(*) as count FROM issues GROUP BY category").all();
    const locationStats = db.prepare("SELECT location, COUNT(*) as count FROM issues GROUP BY location").all();
    const staffStats = db.prepare("SELECT username, resolved_count, total_resolution_time FROM users WHERE role = 'staff'").all();
    
    // Calculate health score per location
    const locations = ["Block A", "Block B", "Lab 1", "Library", "Hostel", "Canteen"];
    const healthScores = locations.map(loc => {
      const stats = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending FROM issues WHERE location = ?").get(loc);
      const score = Math.max(0, Math.min(100, 100 - (stats.pending * 15) - (stats.total * 2)));
      return { location: loc, score };
    });

    res.json({ categoryStats, locationStats, staffStats, healthScores });
  });

  // Escalation Logic (Run every minute)
  setInterval(() => {
    const now = new Date();
    const issues = db.prepare("SELECT * FROM issues WHERE status != 'Resolved'").all();
    
    issues.forEach(issue => {
      const createdAt = new Date(issue.created_at);
      const diffDays = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
      
      let newLevel = 0;
      if (diffDays >= 7) newLevel = 2; // Principal
      else if (diffDays >= 5) newLevel = 1; // HOD
      
      if (newLevel > issue.escalation_level) {
        db.prepare("UPDATE issues SET escalation_level = ? WHERE id = ?").run(newLevel, issue.id);
        const levelName = newLevel === 1 ? "HOD" : "Principal";
        db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(issue.user_id, `Your issue "${issue.title}" has been escalated to ${levelName} due to delay.`);
      }

      // Reminder at Day 3
      if (diffDays === 3 && issue.escalation_level === 0) {
        db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(issue.user_id, `Reminder: Your issue "${issue.title}" is still pending.`);
      }
    });
  }, 60000);

  app.get("/api/issues/:id/comments", (req, res) => {
    const comments = db.prepare("SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC").all(req.params.id);
    res.json(comments);
  });

  app.post("/api/issues/:id/comments", (req, res) => {
    const { author_id, author_name, text } = req.body;
    const { id } = req.params;
    db.prepare("INSERT INTO comments (issue_id, author_id, author_name, text) VALUES (?, ?, ?, ?)").run(id, author_id, author_name, text);
    
    // Notify issue owner
    const issue = db.prepare("SELECT user_id, title FROM issues WHERE id = ?").get(id);
    if (issue && author_id !== issue.user_id) {
      db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(issue.user_id, `${author_name} commented on your issue: "${issue.title}"`);
    }
    
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
