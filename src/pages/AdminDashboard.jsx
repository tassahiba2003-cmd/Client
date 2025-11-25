import React from 'react';

export default function AdminDashboard() {
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'Arial', textAlign: 'center', backgroundColor: '#ffebee', minHeight: '100vh' }}>
      <h1 style={{ color: '#d32f2f' }}>🛡️ Espace Administrateur</h1>
      <p>Bienvenue, maître du jeu. Ici vous pourrez bannir des auteurs et gérer les histoires.</p>
      
      <div style={{ marginTop: '50px', border: '2px dashed #d32f2f', padding: '20px', display: 'inline-block' }}>
        <h3>Statistiques Globales (À venir)</h3>
        <p>Utilisateurs : 12</p>
        <p>Histoires : 5</p>
      </div>

      <br /><br />
      <button onClick={logout} style={{ padding: '10px 20px', backgroundColor: '#d32f2f', color: 'white', border: 'none', cursor: 'pointer' }}>
        Se déconnecter
      </button>
    </div>
  );
}