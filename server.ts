import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Helper function to load DB
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    // Generate Rich Seed Data matching the user's requirements & mockups
    const initialDB = {
      users: [
        { id: "u-admin", name: "Alex Rivers", email: "admin@campus.edu", password: "password123", role: "admin" },
        { id: "u-student1", name: "Jane Doe", email: "student@campus.edu", password: "password123", role: "student" },
        { id: "u-student2", name: "Marcus Thompson", email: "m.thompson@smartcampus.edu", password: "password123", role: "student" },
        { id: "u-student3", name: "Sarah Jenkins", email: "s.jenkins@smartcampus.edu", password: "password123", role: "student" },
        { id: "u-student4", name: "David Chen", email: "d.chen@smartcampus.edu", password: "password123", role: "student" },
        { id: "u-student5", name: "Elena Rodriguez", email: "e.rodriguez@smartcampus.edu", password: "password123", role: "student" },
        { id: "u-student6", name: "Liam O'Connor", email: "l.oconnor@smartcampus.edu", password: "password123", role: "student" }
      ],
      complaints: [
        {
          id: "CMP-4021",
          title: "Library HVAC Fault",
          category: "Electrical",
          description: "The 3rd-floor central air ventilation system is not outputting cold air. It creates a hot humid pocket making it impossible to study there.",
          location: "Library",
          imageUrl: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=600&q=80",
          status: "In Progress",
          remarks: "Maintenance team assigned to investigate the 3rd-floor ventilation issues reported yesterday.",
          createdBy: "student@campus.edu",
          createdByName: "Jane Doe",
          createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), // 2 hours ago
          updatedAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString()
        },
        {
          id: "CMP-3988",
          title: "Hostel D WiFi Outage",
          category: "Internet",
          description: "The main access point router on the second floor of Hostel D is completely unresponsive. No internet is broadcasting.",
          location: "Hostel",
          imageUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80",
          status: "In Progress",
          remarks: "Issue escalated to the IT Infrastructure Head due to persistent router hardware failure.",
          createdBy: "m.thompson@smartcampus.edu",
          createdByName: "Marcus Thompson",
          createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(), // 5 hours ago
          updatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString()
        },
        {
          id: "CMP-3850",
          title: "Broken Bench - Student Union",
          category: "Furniture",
          description: "One of the wooden tables near the cafeteria entry point has split panels and the leg support is completely loose.",
          location: "Campus Area",
          imageUrl: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80",
          status: "Resolved",
          remarks: "Repair completed. The facility is now available for public use again.",
          createdBy: "student@campus.edu",
          createdByName: "Jane Doe",
          createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), // Yesterday
          updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
        },
        {
          id: "CMP-3112",
          title: "Water Seepage in Chemistry Lab B",
          category: "Plumbing",
          description: "Water is continuously dripping from the false ceiling tiles over table 4. Concerns about chemical reactions.",
          location: "Lab",
          imageUrl: "",
          status: "Pending",
          remarks: "",
          createdBy: "d.chen@smartcampus.edu",
          createdByName: "David Chen",
          createdAt: new Date(Date.now() - 40 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 40 * 3600 * 1000).toISOString()
        }
      ],
      categories: ["Electrical", "Plumbing", "Cleanliness", "Internet", "Furniture", "Others"],
      notifications: [
        {
          id: "n-1",
          userId: "student@campus.edu",
          complaintId: "CMP-4021",
          message: "Your complaint 'Library HVAC Fault' has been updated to: In Progress.",
          createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
          read: false
        },
        {
          id: "n-2",
          userId: "student@campus.edu",
          complaintId: "CMP-3850",
          message: "Your complaint 'Broken Bench - Student Union' has been updated to: Resolved.",
          createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
          read: false
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), "utf8");
    return initialDB;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function saveDB(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
}

// Token Verification Middleware (Self-Contained Simple JWT Implementation)
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token is required" });
  }

  try {
    const payload = JSON.parse(Buffer.from(token, "base64").toString("utf8"));
    req.user = payload;
    next();
  } catch (err) {
    return res.status(403).json({ error: "Invalid token" });
  }
}

// Initialize DB setup
loadDB();

// API ROUTES

// 1. Auth Registration
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const db = loadDB();
  const existing = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "Account with this email already exists" });
  }

  const chosenRole = role === "admin" ? "admin" : "student";
  const newUser = {
    id: "u-" + Date.now(),
    name,
    email: email.toLowerCase(),
    password, // Stored directly in memory/file db for MVP/Simple development ease
    role: chosenRole
  };

  db.users.push(newUser);
  saveDB(db);

  // Issue base64 auth token containing user metadata
  const tokenPayload = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
  const token = Buffer.from(JSON.stringify(tokenPayload)).toString("base64");

  res.json({ token, user: tokenPayload });
});

// 2. Auth Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const db = loadDB();
  const user = db.users.find(
    (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const tokenPayload = { id: user.id, name: user.name, email: user.email, role: user.role };
  const token = Buffer.from(JSON.stringify(tokenPayload)).toString("base64");

  res.json({ token, user: tokenPayload });
});

// 3. Get Categories
app.get("/api/categories", (req, res) => {
  const db = loadDB();
  res.json(db.categories);
});

// 4. Create Category (Admin Only)
app.post("/api/categories", authenticateToken, (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Only admins can perform this action" });
  }
  const { category } = req.body;
  if (!category) {
    return res.status(400).json({ error: "Category name is required" });
  }

  const db = loadDB();
  if (db.categories.includes(category)) {
    return res.status(400).json({ error: "Category already exists" });
  }

  db.categories.push(category);
  saveDB(db);
  res.json({ categories: db.categories });
});

// 5. Delete Category (Admin Only)
app.delete("/api/categories", authenticateToken, (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Only admins can perform this action" });
  }
  const { category } = req.body;
  const db = loadDB();
  db.categories = db.categories.filter((c: string) => c !== category);
  saveDB(db);
  res.json({ categories: db.categories });
});

// 6. Submit Complaint (Students)
app.post("/api/complaints", authenticateToken, (req: any, res) => {
  const { title, category, description, location, imageUrl } = req.body;

  if (!title || !category || !description || !location) {
    return res.status(400).json({ error: "Title, category, description and location are required." });
  }

  const db = loadDB();
  const ticketId = "CMP-" + Math.floor(1000 + Math.random() * 9000);

  const newComplaint = {
    id: ticketId,
    title,
    category,
    description,
    location,
    imageUrl: imageUrl || "",
    status: "Pending",
    remarks: "",
    createdBy: req.user.email,
    createdByName: req.user.name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.complaints.unshift(newComplaint);

  // Automatically trigger a submission update notification
  const newNotification = {
    id: "n-" + Date.now(),
    userId: req.user.email,
    complaintId: ticketId,
    message: `Your complaint '${title}' has been successfully submitted under Ticket ID: #${ticketId}.`,
    createdAt: new Date().toISOString(),
    read: false
  };
  db.notifications.unshift(newNotification);

  saveDB(db);
  res.json(newComplaint);
});

// 7. Get Complaints (All for Admins, individual history for Students)
app.get("/api/complaints", authenticateToken, (req: any, res) => {
  const db = loadDB();
  let list = db.complaints;

  if (req.user.role !== "admin") {
    // Return only current student's complaints
    list = db.complaints.filter((c: any) => c.createdBy.toLowerCase() === req.user.email.toLowerCase());
  }

  res.json(list);
});

// 8. Get Single Complaint Details
app.get("/api/complaints/:id", authenticateToken, (req: any, res) => {
  const db = loadDB();
  const complaint = db.complaints.find((c: any) => c.id === req.params.id);

  if (!complaint) {
    return res.status(404).json({ error: "Complaint not found" });
  }

  // Security check: Students can only view their own complaint details
  if (req.user.role !== "admin" && complaint.createdBy.toLowerCase() !== req.user.email.toLowerCase()) {
    return res.status(403).json({ error: "Access denied" });
  }

  res.json(complaint);
});

// 9. Update Complaint Status & remarks (Admin Only)
app.put("/api/complaints/:id/status", authenticateToken, (req: any, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Only administrators can resolve complaints" });
  }

  const { status, remarks } = req.body;
  if (!status) {
    return res.status(400).json({ error: "Status is required" });
  }

  const db = loadDB();
  const index = db.complaints.findIndex((c: any) => c.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Complaint not found" });
  }

  const updatedComplaint = {
    ...db.complaints[index],
    status,
    remarks: remarks || "",
    updatedAt: new Date().toISOString()
  };

  db.complaints[index] = updatedComplaint;

  // Add notification for the relevant student about status changes
  const newNotification = {
    id: "n-" + Date.now(),
    userId: updatedComplaint.createdBy,
    complaintId: updatedComplaint.id,
    message: `Your complaint '${updatedComplaint.title}' is now: ${status}. Remarks: ${remarks || "None"}`,
    createdAt: new Date().toISOString(),
    read: false
  };
  db.notifications.unshift(newNotification);

  saveDB(db);
  res.json(updatedComplaint);
});

// 10. Get Notifications
app.get("/api/notifications", authenticateToken, (req: any, res) => {
  const db = loadDB();
  const list = db.notifications.filter(
    (n: any) => n.userId.toLowerCase() === req.user.email.toLowerCase()
  );
  res.json(list);
});

// 11. Mark Notifications as Read
app.post("/api/notifications/read", authenticateToken, (req: any, res) => {
  const db = loadDB();
  db.notifications = db.notifications.map((n: any) => {
    if (n.userId.toLowerCase() === req.user.email.toLowerCase()) {
      return { ...n, read: true };
    }
    return n;
  });
  saveDB(db);
  res.json({ success: true });
});

// Vite Middleware & Static Serves
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in Development Mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in Production Mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
