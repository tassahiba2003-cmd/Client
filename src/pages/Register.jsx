import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios'; // On utilise notre config Axios

export default function Register() {
  // --- ÉTATS ---
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // --- LOGIQUE ---
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      // Appel à la route d'inscription documentée par ton binôme
      await api.post('/auth/register', formData);
      
      alert("Compte créé avec succès ! Connecte-toi maintenant.");
      navigate('/login'); // Redirection vers le login

    } catch (err) {
      console.error(err);
      // On affiche le message d'erreur du serveur ou un message générique
      setError(err.response?.data?.message || "Erreur lors de l'inscription.");
    }
  };

  // --- STYLES (Les mêmes que Login pour la cohérence) ---
  const pageContainerStyle = {
    backgroundColor: '#F0EAD6',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: '"Comic Sans MS", "cursive", sans-serif',
    color: '#333'
  };

  const cardStyle = {
    backgroundColor: '#fff',
    padding: '30px 40px',
    border: '3px solid #333',
    borderRadius: '8px',
    width: '100%',
    maxWidth: '400px', // Un peu plus large car plus de champs
    textAlign: 'center',
    boxShadow: '5px 5px 0px #333'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    margin: '8px 0',
    border: '2px solid #333',
    borderRadius: '4px',
    boxSizing: 'border-box',
    fontFamily: 'inherit'
  };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    marginTop: '20px',
    backgroundColor: '#4CAF50', // Un peu de vert pour l'action positive
    border: '3px solid #333',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '16px',
    cursor: 'pointer',
    borderRadius: '4px',
    fontFamily: 'inherit',
    boxShadow: '3px 3px 0px #333'
  };

  return (
    <div style={pageContainerStyle}>
      <h1 style={{ marginBottom: '20px' }}>Rejoins l'aventure</h1>
      
      {error && <div style={{ color: 'red', marginBottom: '10px', fontWeight: 'bold' }}>{error}</div>}

      <div style={cardStyle}>
        <h2 style={{ textDecoration: 'underline', marginBottom: '20px' }}>Sign Up</h2>
        
        <form onSubmit={handleSubmit}>
          {/* Nom et Prénom */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text" name="nom" placeholder="Nom" required 
              value={formData.nom} onChange={handleChange} style={inputStyle} 
            />
            <input 
              type="text" name="prenom" placeholder="Prénom" required 
              value={formData.prenom} onChange={handleChange} style={inputStyle} 
            />
          </div>

          {/* Email */}
          <input 
            type="email" name="email" placeholder="Email" required 
            value={formData.email} onChange={handleChange} style={inputStyle} 
          />

          {/* Password */}
          <input 
            type="password" name="password" placeholder="Mot de passe" required 
            value={formData.password} onChange={handleChange} style={inputStyle} 
          />

          <button type="submit" style={buttonStyle}>Créer mon compte</button>
        </form>
      </div>

      <div style={{ marginTop: '20px', fontSize: '18px' }}>
        Déjà un compte ? 
        <Link to="/login" style={{ marginLeft: '10px', color: '#333', fontWeight: 'bold', textDecoration: 'underline' }}>
          Se connecter
        </Link>
      </div>
    </div>
  );
}