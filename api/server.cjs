const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Configuration de la connexion MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "password",
  database: "project_db",
});

// Connexion à la base de données
db.connect((err) => {
  if (err) {
    console.error("Erreur de connexion à MySQL:", err);
    return;
  }
  console.log("Connecté à la base de données project_db avec succès!");
});

// ========== ROUTES POUR LES UTILISATEURS ==========

// GET /users - Récupérer tous les utilisateurs
app.get("/users", (req, res) => {
  const query = "SELECT * FROM users ORDER BY id DESC";

  db.query(query, (err, results) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur serveur",
      });
    }
    res.json({
      success: true,
      count: results.length,
      data: results,
    });
  });
});

// GET /users/:id - Récupérer un utilisateur par son ID
app.get("/users/:id", (req, res) => {
  const { id } = req.params;
  const query = "SELECT * FROM users WHERE id = ?";

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur serveur",
      });
    }
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }
    res.json({
      success: true,
      data: results[0],
    });
  });
});

// POST /users - Créer un nouvel utilisateur
app.post("/users", (req, res) => {
  const { nom, email, role } = req.body;

  if (!nom || !email) {
    return res.status(400).json({
      success: false,
      message: "Le nom et l'email sont requis",
    });
  }

  const query = "INSERT INTO users (nom, email, role) VALUES (?, ?, ?)";

  db.query(query, [nom, email, role || "user"], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          success: false,
          message: "Cet email existe déjà",
        });
      }
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la création",
      });
    }
    res.status(201).json({
      success: true,
      message: "Utilisateur créé avec succès",
      id: result.insertId,
    });
  });
});

// PUT /users/:id - Mettre à jour un utilisateur
app.put("/users/:id", (req, res) => {
  const { id } = req.params;
  const { nom, email, role } = req.body;

  const query = "UPDATE users SET nom = ?, email = ?, role = ? WHERE id = ?";

  db.query(query, [nom, email, role, id], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la mise à jour",
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }
    res.json({
      success: true,
      message: "Utilisateur mis à jour avec succès",
    });
  });
});

// DELETE /users/:id - Supprimer un utilisateur
app.delete("/users/:id", (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM users WHERE id = ?";

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la suppression",
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }
    res.json({
      success: true,
      message: "Utilisateur supprimé avec succès",
    });
  });
});

// ========== ROUTES POUR LES PROJETS ==========

// GET /projects - Récupérer tous les projets avec le nom de l'utilisateur responsable
app.get("/projects", (req, res) => {
  const query = `
        SELECT 
            p.id,
            p.titre,
            p.description,
            p.user_id,
            u.nom AS responsable,
            u.email AS responsable_email,
            u.role AS responsable_role
        FROM projects p
        LEFT JOIN users u ON p.user_id = u.id
        ORDER BY p.id DESC
    `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur serveur",
      });
    }
    res.json({
      success: true,
      count: results.length,
      data: results,
    });
  });
});

// GET /projects/:id - Récupérer un projet par son ID
app.get("/projects/:id", (req, res) => {
  const { id } = req.params;
  const query = `
        SELECT 
            p.id,
            p.titre,
            p.description,
            p.user_id,
            u.nom AS responsable,
            u.email AS responsable_email,
            u.role AS responsable_role
        FROM projects p
        LEFT JOIN users u ON p.user_id = u.id
        WHERE p.id = ?
    `;

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur serveur",
      });
    }
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Projet non trouvé",
      });
    }
    res.json({
      success: true,
      data: results[0],
    });
  });
});

// POST /projects - Créer un nouveau projet
app.post("/projects", (req, res) => {
  const { titre, description, user_id } = req.body;

  if (!titre || !user_id) {
    return res.status(400).json({
      success: false,
      message: "Le titre et l'ID de l'utilisateur sont requis",
    });
  }

  const query =
    "INSERT INTO projects (titre, description, user_id) VALUES (?, ?, ?)";

  db.query(query, [titre, description, user_id], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la création",
      });
    }
    res.status(201).json({
      success: true,
      message: "Projet créé avec succès",
      id: result.insertId,
    });
  });
});

// PUT /projects/:id - Mettre à jour un projet
app.put("/projects/:id", (req, res) => {
  const { id } = req.params;
  const { titre, description, user_id } = req.body;

  const query =
    "UPDATE projects SET titre = ?, description = ?, user_id = ? WHERE id = ?";

  db.query(query, [titre, description, user_id, id], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la mise à jour",
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Projet non trouvé",
      });
    }
    res.json({
      success: true,
      message: "Projet mis à jour avec succès",
    });
  });
});

// DELETE /projects/:id - Supprimer un projet
app.delete("/projects/:id", (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM projects WHERE id = ?";

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la suppression",
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Projet non trouvé",
      });
    }
    res.json({
      success: true,
      message: "Projet supprimé avec succès",
    });
  });
});

// ========== ROUTES POUR LES EMAILS ==========

// GET /emails - Récupérer tous les emails
app.get("/emails", (req, res) => {
  const query = "SELECT * FROM emails ORDER BY created_at DESC";

  db.query(query, (err, results) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur serveur",
      });
    }
    res.json({
      success: true,
      count: results.length,
      data: results,
    });
  });
});

// GET /emails/:id - Récupérer un email par son ID
app.get("/emails/:id", (req, res) => {
  const { id } = req.params;
  const query = "SELECT * FROM emails WHERE id = ?";

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur serveur",
      });
    }
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Email non trouvé",
      });
    }
    res.json({
      success: true,
      data: results[0],
    });
  });
});

// POST /emails - Enregistrer un nouveau message/email
app.post("/emails", (req, res) => {
  const { email, subject, message } = req.body;

  // Validation des données
  if (!email || !subject || !message) {
    return res.status(400).json({
      success: false,
      message: "L'email, le sujet et le message sont requis",
    });
  }

  // Validation du format email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Format d'email invalide",
    });
  }

  const query = "INSERT INTO emails (email, subject, message) VALUES (?, ?, ?)";

  db.query(query, [email, subject, message], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de l'envoi du message",
      });
    }
    res.status(201).json({
      success: true,
      message: "Message envoyé avec succès!",
      id: result.insertId,
    });
  });
});

// DELETE /emails/:id - Supprimer un email
app.delete("/emails/:id", (req, res) => {
  const { id } = req.params;
  const query = "DELETE FROM emails WHERE id = ?";

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error("Erreur:", err);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la suppression",
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Email non trouvé",
      });
    }
    res.json({
      success: true,
      message: "Email supprimé avec succès",
    });
  });
});

// ========== ROUTE D'ACCUEIL ==========

app.get("/", (req, res) => {
  res.json({
    message: "API Project Management",
    version: "1.0.0",
    endpoints: {
      users: {
        "GET /users": "Liste tous les utilisateurs",
        "GET /users/:id": "Récupère un utilisateur",
        "POST /users": "Crée un utilisateur",
        "PUT /users/:id": "Met à jour un utilisateur",
        "DELETE /users/:id": "Supprime un utilisateur",
      },
      projects: {
        "GET /projects": "Liste tous les projets avec responsables",
        "GET /projects/:id": "Récupère un projet",
        "POST /projects": "Crée un projet",
        "PUT /projects/:id": "Met à jour un projet",
        "DELETE /projects/:id": "Supprime un projet",
      },
      emails: {
        "GET /emails": "Liste tous les emails",
        "GET /emails/:id": "Récupère un email",
        "POST /emails": "Envoie un email",
        "DELETE /emails/:id": "Supprime un email",
      },
    },
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`===========================================`);
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📚 Documentation: http://localhost:${PORT}`);
  console.log(`===========================================`);
});
