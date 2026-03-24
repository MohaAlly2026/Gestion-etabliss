// server.js

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mysql = require("mysql2");

// Charger les variables d’environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Connexion à MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gest_etablissement_db",
});

db.connect((err) => {
  if (err) {
    console.error("Erreur de connexion à MySQL :", err);
    return;
  }
  console.log("Connecté à MySQL");
});

// Route de test
app.get("/", (req, res) => {
  res.json({ message: "API gestion d'établissement en ligne ✅" });
});

// GET /etablissements → liste
app.get("/etablissements", (req, res) => {
  const sql = "SELECT * FROM etablissement";
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    return res.json(results);
  });
});

// POST /etablissements → créer un établissement
app.post("/etablissements", (req, res) => {
  const { nom, zap, cisco, dren, telephone, email } = req.body;

  const sql = `
    INSERT INTO etablissement
      (nom, zap, cisco, dren, telephone, email)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [nom, zap, cisco, dren, telephone, email], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    return res.status(201).json({ id: result.insertId, message: "Établissement créé" });
  });
});

// GET /etablissements/:id → lire un seul établissement
app.get("/etablissements/:id", (req, res) => {
  const id = req.params.id;

  const sql = "SELECT * FROM etablissement WHERE id = ?";
  db.query(sql, [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: "Établissement non trouvé" });
    }
    return res.json(results[0]);
  });
});

// PUT /etablissements/:id → modifier un établissement
app.put("/etablissements/:id", (req, res) => {
  const id = req.params.id;
  const { nom, zap, cisco, dren, telephone, email } = req.body;

  const sql = `
    UPDATE etablissement
    SET nom = ?, zap = ?, cisco = ?, dren = ?, telephone = ?, email = ?
    WHERE id = ?
  `;

  db.query(sql, [nom, zap, cisco, dren, telephone, email, id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Établissement non trouvé" });
    }
    return res.json({ message: "Établissement mis à jour" });
  });
});

// DELETE /etablissements/:id → supprimer un établissement
app.delete("/etablissements/:id", (req, res) => {
  const id = req.params.id;

  const sql = "DELETE FROM etablissement WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Établissement non trouvé" });
    }
    return res.json({ message: "Établissement supprimé" });
  });
});

/// POST /classes → créer une classe
app.post("/classes", (req, res) => {
  const { libelle, niveau, effectif_max } = req.body;

  const insertSql = `
    INSERT INTO classe (libelle, niveau, effectif_max)
    VALUES (?, ?, ?)
  `;

  db.query(insertSql, [libelle, niveau, effectif_max], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const id = result.insertId;

    // Récupérer la classe complète depuis la base
    const selectSql = "SELECT * FROM classe WHERE id = ?";
    db.query(selectSql, [id], (selErr, rows) => {
      if (selErr || rows.length === 0) {
        return res.status(500).json({ error: "Erreur récupération classe" });
      }

      const newClasse = rows[0]; // { id, libelle, niveau, effectif_max }

      return res.status(201).json(newClasse);
    });
  });
});


// GET /classes → liste de toutes les classes
app.get("/classes", (req, res) => {
  const sql = "SELECT * FROM classe";
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    return res.json(results);
  });
});

// GET /classes/:id → classe unique
app.get("/classes/:id", (req, res) => {
  const id = req.params.id;
  const sql = "SELECT * FROM classe WHERE id = ?";
  db.query(sql, [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: "Classe non trouvée" });
    }
    return res.json(results[0]);
  });
});

// PUT /classes/:id → mettre à jour une classe
app.put("/classes/:id", (req, res) => {
  const id = req.params.id;
  const { libelle, niveau, effectif_max } = req.body;

  const sql = `
    UPDATE classe
    SET libelle = ?, niveau = ?, effectif_max = ?
    WHERE id = ?
  `;

  db.query(sql, [libelle, niveau, effectif_max, id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Classe non trouvée" });
    }
    return res.json({ message: "Classe mise à jour" });
  });
});

// DELETE /classes/:id → supprimer une classe
app.delete("/classes/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM classe WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Classe non trouvée" });
    }
    return res.json({ message: "Classe supprimée" });
  });
});


// ==================== ÉLÈVES - CORRIGÉ ✅ ====================
app.get("/eleves", async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM eleves");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/eleves", async (req, res) => {
  const { matricule, nom, prenom, id_classe, telephone_parent } = req.body; // ✅ Champs frontend
  try {
    const [result] = await pool.execute(
      "INSERT INTO eleves (matricule, nom, prenom, id_classe, telephone_parent) VALUES (?, ?, ?, ?, ?)",
      [matricule, nom, prenom, id_classe || null, telephone_parent || null]
    );
    
    // ✅ Récupère l'élève COMPLET créé
    const [rows] = await pool.execute("SELECT * FROM eleves WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]); // {id, matricule, nom, prenom, id_classe, telephone_parent}
  } catch (err) {
    console.error("Erreur POST /eleves:", err);
    res.status(500).json({ error: err.message });
  }
});

app.delete("/eleves/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const [result] = await pool.execute("DELETE FROM eleves WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Élève non trouvé" });
    }
    res.json({ message: "Élève supprimé" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur Express en écoute sur http://localhost:${PORT}`);
});


