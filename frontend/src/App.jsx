import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [etablissement, setEtablissement] = useState(null);
  const [classes, setClasses] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [activeSection, setActiveSection] = useState("accueil");

  useEffect(() => {
    const fetchEtablissement = async () => {
      const res = await fetch("http://localhost:3000/etablissements");
      const data = await res.json();
      setEtablissement(data[0] || null);
    };

    const fetchClasses = async () => {
      const res = await fetch("http://localhost:3000/classes");
      const data = await res.json();
      setClasses(data);
    };

    const fetchEleves = async () => {
      const res = await fetch("http://localhost:3000/eleves");
      const data = await res.json();
      setEleves(data);
    };

    fetchEtablissement();
    fetchClasses();
    fetchEleves();
  }, []);

  // === Section Accueil : uniquement établissement ===
  const SectionAccueil = () => {
    if (!etablissement || activeSection !== "accueil") return null;

    return (
      <section id="accueil" className="section">
        <h2 className="section-title">Accueil – Établissement</h2>
        <dl className="infos">
          <div>
            <dt><strong>ZAP</strong></dt>
            <dd>{etablissement.zap}</dd>
          </div>
          <div>
            <dt><strong>Cisco</strong></dt>
            <dd>{etablissement.cisco}</dd>
          </div>
          <div>
            <dt><strong>DREN</strong></dt>
            <dd>{etablissement.dren}</dd>
          </div>
          <div>
            <dt><strong>Téléphone</strong></dt>
            <dd>{etablissement.telephone}</dd>
          </div>
          <div>
            <dt><strong>Email</strong></dt>
            <dd>{etablissement.email}</dd>
          </div>
        </dl>
      </section>
    );
  };

  // === Section Classes : table + formulaire + édition + validation unique ===
  const SectionClasses = () => {
    const [editingId, setEditingId] = useState(null);
    const [editingNiveau, setEditingNiveau] = useState("");
    const [error, setError] = useState("");

    const handleAddClasse = async (e) => {
      e.preventDefault();
      const form = e.target;
      const formData = new FormData(form);
      const body = Object.fromEntries(formData);

      // Validation unique niveau
      const niveauExisteDeja = classes.some(
        (classe) => classe.niveau.toLowerCase() === body.niveau.toLowerCase()
      );

      if (niveauExisteDeja) {
        setError(`Le niveau "${body.niveau}" existe déjà !`);
        return;
      }

      setError("");

      try {
        const res = await fetch("http://localhost:3000/classes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) throw new Error(`Erreur ${res.status}`);

        const newClasse = await res.json();
        setClasses((prev) => [...prev, newClasse]);
        form.reset();
      } catch (err) {
        setError("Erreur lors de l'ajout de la classe.");
      }
    };

    const handleDeleteClasse = async (id) => {
      await fetch(`http://localhost:3000/classes/${id}`, { method: "DELETE" });
      setClasses((prev) => prev.filter((c) => c.id !== id));
    };

    const handleStartEdit = (id, niveau) => {
      setEditingId(id);
      setEditingNiveau(niveau);
      setError("");
    };

    const handleSaveEdit = async () => {
      // Validation unique (sauf pour la classe en cours d'édition)
      const niveauExisteDeja = classes.some(
        (c) => c.id !== editingId && c.niveau.toLowerCase() === editingNiveau.toLowerCase()
      );

      if (niveauExisteDeja) {
        setError(`Le niveau "${editingNiveau}" existe déjà dans une autre classe !`);
        return;
      }

      const classeToUpdate = classes.find((c) => c.id === editingId);
      const updatedClasse = { ...classeToUpdate, niveau: editingNiveau };

      try {
        const res = await fetch(`http://localhost:3000/classes/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedClasse),
        });

        if (!res.ok) throw new Error(`Erreur ${res.status}`);

        const savedClasse = await res.json();
        setClasses((prev) =>
          prev.map((c) => (c.id === editingId ? savedClasse : c))
        );
        setEditingId(null);
        setEditingNiveau("");
      } catch (err) {
        setError("Erreur lors de la modification.");
      }
    };

    const handleCancelEdit = () => {
      setEditingId(null);
      setEditingNiveau("");
      setError("");
    };

    if (activeSection !== "classes") return null;

    return (
      <section id="classes" className="section">
        <h2 className="section-title">Classes</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleAddClasse} className="form">
          <input
            name="libelle"
            placeholder="Libellé (ex: 6A)"
            required
          />
          <input
            name="niveau"
            placeholder="Niveau (ex: 6ème)"
            required
          />
          <input
            type="number"
            name="effectif_max"
            placeholder="Effectif max"
            defaultValue="40"
          />
          <button type="submit" className="btn-primary">Ajouter</button>
        </form>

        {classes.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Classe</th>
                <th>Niveau</th>
                <th>Max élèves</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((classe) => (
                <tr key={classe.id}>
                  <td>{classe.libelle}</td>
                  <td>
                    {editingId === classe.id ? (
                      <div className="edit-cell">
                        <input
                          value={editingNiveau}
                          onChange={(e) => setEditingNiveau(e.target.value)}
                          className="edit-input"
                          autoFocus
                        />
                      </div>
                    ) : (
                      <span
                        className="editable-cell"
                        onClick={() => handleStartEdit(classe.id, classe.niveau)}
                        title="Clique pour modifier"
                      >
                        {classe.niveau}
                      </span>
                    )}
                  </td>
                  <td>{classe.effectif_max}</td>
                  <td>
                    {editingId === classe.id ? (
                      <div className="edit-actions">
                        <button
                          className="btn-primary btn-small"
                          onClick={handleSaveEdit}
                        >
                          💾
                        </button>
                        <button
                          className="btn-danger btn-small"
                          onClick={handleCancelEdit}
                        >
                          ❌
                        </button>
                      </div>
                    ) : (
                      <button
                        className="btn-danger"
                        onClick={() => handleDeleteClasse(classe.id)}
                      >
                        Supprimer
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">Aucune classe enregistrée.</p>
        )}
      </section>
    );
  };

  // === Section Élèves : table + formulaire ===
  const SectionEleves = () => {
    const handleAddEleve = async (e) => {
      e.preventDefault();
      const form = e.target;
      const formData = new FormData(form);
      const body = Object.fromEntries(formData);

      try {
        const res = await fetch("http://localhost:3000/eleves", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) throw new Error(`Erreur ${res.status}`);

        const newEleve = await res.json();
        setEleves((prev) => [...prev, newEleve]);
        form.reset();
      } catch (err) {
        alert("Erreur lors de l'ajout de l'élève.");
      }
    };

    const handleDeleteEleve = async (id) => {
      await fetch(`http://localhost:3000/eleves/${id}`, { method: "DELETE" });
      setEleves((prev) => prev.filter((e) => e.id !== id));
    };

    if (activeSection !== "eleves") return null;

    return (
      <section id="eleves" className="section">
        <h2 className="section-title">Élèves</h2>

        <form onSubmit={handleAddEleve} className="form">
          <input
            name="matricule"
            placeholder="Matricule"
            required
          />
          <input
            name="nom"
            placeholder="Nom"
            required
          />
          <input
            name="prenom"
            placeholder="Prénom"
            required
          />
          <input
            name="id_classe"
            type="number"
            placeholder="ID Classe (ex: 1)"
          />
          <input
            name="telephone_parent"
            placeholder="Téléphone parent"
          />
          <button type="submit" className="btn-primary">Ajouter</button>
        </form>

        {eleves.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Matricule</th>
                <th>Élève</th>
                <th>Classe</th>
                <th>Parents</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {eleves.map((eleve) => (
                <tr key={eleve.id}>
                  <td>{eleve.matricule}</td>
                  <td>{eleve.nom} {eleve.prenom}</td>
                  <td>{eleve.id_classe}</td>
                  <td>{eleve.telephone_parent}</td>
                  <td>
                    <button
                      className="btn-danger"
                      onClick={() => handleDeleteEleve(eleve.id)}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">Aucun élève enregistré.</p>
        )}
      </section>
    );
  };

  if (!etablissement) {
    return (
      <div className="App">
        <nav className="navbar">
          <div className="nav-brand">Gestion établissement</div>
          <div className="nav-links">
            <a href="#accueil" className="nav-link" onClick={() => setActiveSection("accueil")}>
              Accueil
            </a>
            <a href="#classes" className="nav-link" onClick={() => setActiveSection("classes")}>
              Classes
            </a>
            <a href="#eleves" className="nav-link" onClick={() => setActiveSection("eleves")}>
              Élèves
            </a>
          </div>
        </nav>
        <main className="main">
          <p>Chargement des informations...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="App">
      <nav className="navbar">
        <div className="nav-brand">
          {etablissement.nom}
          <span> – Système de gestion scolaire</span>
        </div>
        <div className="nav-links">
          <a
            href="#accueil"
            className={activeSection === "accueil" ? "nav-link nav-link--active" : "nav-link"}
            onClick={() => setActiveSection("accueil")}
          >
            Accueil
          </a>
          <a
            href="#classes"
            className={activeSection === "classes" ? "nav-link nav-link--active" : "nav-link"}
            onClick={() => setActiveSection("classes")}
          >
            Classes
          </a>
          <a
            href="#eleves"
            className={activeSection === "eleves" ? "nav-link nav-link--active" : "nav-link"}
            onClick={() => setActiveSection("eleves")}
          >
            Élèves
          </a>
        </div>
      </nav>

      <section className="dashboard">
        <div className="stat-card">
          <div className="stat-value">{classes.length}</div>
          <div className="stat-label">Classes</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{eleves.length}</div>
          <div className="stat-label">Élèves</div>
        </div>
      </section>

      <main className="main">
        <SectionAccueil />
        <SectionClasses />
        <SectionEleves />
      </main>

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} Gestion de l'établissement scolaire moderne</p>
      </footer>
    </div>
  );
}

export default App;
