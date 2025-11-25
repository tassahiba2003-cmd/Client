import { Navigate } from 'react-router-dom';

// Ce composant sert d'enveloppe de sécurité
export default function ProtectedRoute({ children }) {
  // 1. On regarde dans la poche de l'utilisateur s'il a son ticket (token)
  const token = localStorage.getItem('token');

  // 2. Si pas de token, on le renvoie à l'entrée (Login)
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 3. Sinon, on le laisse entrer (on affiche la page demandée)
  return children;
}