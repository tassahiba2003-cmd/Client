import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios'; // On importe notre configuration API

export default function Login() {
  // --- ÉTATS ---
  const [email, setEmail] = useState('');     // On utilise bien 'email' et pas 'username'
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);   // Pour afficher les erreurs (ex: mot de passe faux)
  const navigate = useNavigate();             // Pour la redirection

  // --- COMPORTEMENT ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null); // On efface les anciennes erreurs

    try {
      // 1. Appel au Backend
      const response = await api.post('/auth/login', {
        email: email,
        password: password
      });

      // 2. Récupération des données (Token + User)
      // On suppose que le backend renvoie { token: "...", user: { role: "admin", ... } }
      const { token, user } = response.data;
      
      // 3. Sauvegarde dans le navigateur
      localStorage.setItem('token', token);
      // On sauvegarde aussi les infos user pour savoir qui est connecté
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }
      
      console.log("Connexion réussie :", user);

      // 4. AIGUILLAGE SELON LE RÔLE
      if (user && user.role === 'admin') {
        // Cas Admin : On redirige vers le tableau de bord administrateur
        console.log("Redirection vers Admin...");
        navigate('/admin'); 
      } else {
        // Cas Utilisateur (Auteur/Lecteur) : On redirige vers l'accueil
        // C'est la page qui permet de choisir entre "Jouer" et "Créer" (tes deux colonnes)
        console.log("Redirection vers Accueil...");
        navigate('/');
      }

    } catch (err) {
      console.error("Erreur de connexion :", err);
      // On affiche le message d'erreur renvoyé par le serveur, ou un message par défaut
      setError(err.response?.data?.message || "Email ou mot de passe incorrect.");
    }
  };

  // --- STYLES (Design "Hand-Drawn") ---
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
    maxWidth: '350px',          
    textAlign: 'center',
    boxShadow: '5px 5px 0px #333'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    margin: '10px 0', 
    border: '2px solid #333',
    borderRadius: '4px',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    fontSize: '1em'
  };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    marginTop: '20px',
    backgroundColor: '#333', // Fond noir pour contraster
    color: '#fff',           // Texte blanc
    border: '3px solid #333',       
    fontWeight: 'bold',
    fontSize: '16px',
    cursor: 'pointer',
    borderRadius: '4px',
    fontFamily: 'inherit',
    transition: 'all 0.2s'
  };

  return (
    <div style={pageContainerStyle}>
      <h1 style={{ marginBottom: '30px' }}>Livre dont vous êtes le héros</h1>
      
      {/* Message d'erreur en rouge si la connexion échoue */}
      {error && (
        <div style={{ 
          color: 'red', 
          fontWeight: 'bold', 
          marginBottom: '15px', 
          border: '2px dashed red', 
          padding: '10px', 
          backgroundColor: '#ffe6e6' 
        }}>
          ⚠️ {error}
        </div>
      )}

      <div style={cardStyle}>
        <h2 style={{ textDecoration: 'underline', marginBottom: '25px' }}>Login</h2>
        
        <form onSubmit={handleSubmit}>
          <div>
            <input 
              type="email" 
              placeholder="Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <input 
              type="password" 
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          
          <button 
            type="submit" 
            style={buttonStyle}
            onMouseOver={(e) => { e.target.style.backgroundColor = '#fff'; e.target.style.color = '#333'; }}
            onMouseOut={(e) => { e.target.style.backgroundColor = '#333'; e.target.style.color = '#fff'; }}
          >
            Se connecter
          </button>
        </form>
      </div>

      <div style={{ marginTop: '20px', fontSize: '18px' }}>
        Nouveau ici ? 
        <Link to="/signup" style={{ marginLeft: '10px', color: '#333', fontWeight: 'bold', textDecoration: 'underline' }}>
          Créer un compte
        </Link>
      </div>
    </div>
  );
}