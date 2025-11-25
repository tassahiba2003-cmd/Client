import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Game from './pages/Game';
import AdminDashboard from './pages/AdminDashboard';
import StoryEditor from './pages/StoryEditor'; // Import de l'éditeur d'histoire
import ProtectedRoute from './components/ProtectedRoute'; // Le Vigile de sécurité

function App() {
  // On récupère l'URL actuelle pour savoir si on doit cacher la Navbar
  const location = useLocation();
  
  // On cache la Navbar sur les pages Login et Signup pour que l'utilisateur soit focus
  const hideNavbar = location.pathname === '/login' || location.pathname === '/signup';

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      
      {/* --- BARRE DE NAVIGATION (Visible seulement si on est connecté) --- */}
      {!hideNavbar && (
        <nav style={{ 
          backgroundColor: '#333', 
          padding: '15px 30px', 
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
        }}>
          {/* Logo / Titre du site */}
          <div style={{ fontWeight: 'bold', fontSize: '1.4em' }}>
            📖 <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>NAHB</Link>
          </div>
          
          {/* Menu Droite */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <Link to="/" style={{ color: '#ccc', textDecoration: 'none' }}>Accueil</Link>
            
            {/* Bouton de déconnexion */}
            <button 
              onClick={() => {
                // On vide le stockage local pour déconnecter l'utilisateur
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                // On redirige vers la page de connexion
                window.location.href = '/login';
              }}
              style={{ 
                backgroundColor: 'transparent', 
                border: '1px solid white', 
                color: 'white', 
                padding: '5px 10px', 
                cursor: 'pointer', 
                borderRadius: '4px' 
              }}
            >
              Déconnexion
            </button>
          </div>
        </nav>
      )}

      {/* --- LES ROUTES (LE CŒUR DE L'APPLICATION) --- */}
      <Routes>
        
        {/* === PAGES PUBLIQUES === */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Register />} />

        {/* === PAGES PROTÉGÉES (Nécessitent une connexion) === */}
        
        {/* Accueil (Tableau de bord Auteur/Lecteur) */}
        <Route path="/" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        
        {/* Mode Jeu (Lecture d'une histoire) */}
        <Route path="/play/:storyId" element={
          <ProtectedRoute>
            <Game />
          </ProtectedRoute>
        } />

        {/* Mode Édition (Création d'une histoire) */}
        <Route path="/edit/:storyId" element={
          <ProtectedRoute>
            <StoryEditor />
          </ProtectedRoute>
        } />

        {/* Espace Admin (Tableau de bord modération) */}
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } />

      </Routes>

    </div>
  );
}

export default App;