import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Home() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  // --- ÉTATS ---
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newStoryTitle, setNewStoryTitle] = useState(''); // Juste le titre !

  // --- CHARGEMENT ---
  useEffect(() => {
    const userStored = localStorage.getItem('user');
    let userObj = null;
    if (userStored) {
      try { userObj = JSON.parse(userStored); } catch (e) {}
    }
    if (!userObj) {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const payload = JSON.parse(window.atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
          userObj = { _id: payload.id || payload.userId || payload.sub, prenom: 'Aventurier' };
        } catch (e) {}
      }
    }
    setCurrentUser(userObj);
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await api.get('/stories'); 
      setStories(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Erreur chargement:", error);
      setLoading(false);
    }
  };

  // --- ACTIONS ---
  const handleCreateStory = async (e) => {
    e.preventDefault();
    try {
      // On envoie une description par défaut car le backend l'oblige
      const response = await api.post('/stories', {
        title: newStoryTitle,
        description: "Nouvelle histoire (à éditer)", 
        tags: []
      });

      alert(`Histoire "${response.data.title}" créée !`);
      setNewStoryTitle('');
      setShowCreateModal(false);
      fetchStories(); 
    } catch (error) {
      console.error("Erreur création:", error);
      alert("Erreur lors de la création.");
    }
  };

  const handlePublish = async (story) => {
    if (!story.startPageId) {
      alert("⚠️ Impossible de publier ! Créez au moins une page dans l'éditeur.");
      return;
    }
    if (!window.confirm("Publier cette histoire ?")) return;
    try {
      await api.put(`/stories/${story._id}`, { status: 'published' });
      fetchStories();
    } catch (error) { console.error(error); }
  };

  const handleDelete = async (storyId) => {
    if (!window.confirm("Supprimer définitivement ?")) return;
    try {
      await api.delete(`/stories/${storyId}`);
      setStories(stories.filter(s => s._id !== storyId));
    } catch (error) { console.error(error); }
  };

  // --- FILTRAGE ---
  const playableStories = stories.filter(story => story.status === 'published');
  
  const myStories = stories.filter(story => {
    if (!currentUser) return false;
    let storyAuthorId = "inconnu";
    if (story.author) {
        if (typeof story.author === 'object') {
            storyAuthorId = String(story.author._id || story.author.id);
        } else {
            storyAuthorId = String(story.author);
        }
    }
    const myId = String(currentUser._id || currentUser.id || currentUser.userId || '');
    return storyAuthorId === myId;
  });

  // --- STYLES ---
  const commonHandDrawn = { fontFamily: '"Comic Sans MS", "cursive", sans-serif', color: '#333', border: '3px solid #333', backgroundColor: 'transparent' };
  const containerStyle = { backgroundColor: '#F0EAD6', minHeight: 'calc(100vh - 60px)', padding: '30px' };
  const bigBoxStyle = { ...commonHandDrawn, backgroundColor: '#fff', padding: '20px', borderRadius: '8px', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', minWidth: '300px' };
  const buttonBase = { ...commonHandDrawn, cursor: 'pointer', fontWeight: 'bold', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '5px 10px', fontSize: '0.9em', borderRadius: '4px' };
  const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
  const modalContentStyle = { ...bigBoxStyle, maxWidth: '400px', flex: 'none', boxShadow: '10px 10px 0px #333' };

  if (loading) return <div style={{...containerStyle, textAlign: 'center'}}>Chargement...</div>;

  return (
    <div style={containerStyle}>
      <h1 style={{ fontFamily: '"Comic Sans MS"', textAlign: 'center', marginBottom: '30px' }}>
        Bienvenue, {currentUser?.prenom || 'Aventurier'} !
      </h1>

      <div style={{ display: 'flex', gap: '40px', flexDirection: 'row', flexWrap: 'wrap' }}>

        {/* GAUCHE : JOUER */}
        <div style={bigBoxStyle}>
          <h2 style={{ textDecoration: 'underline', margin: 0 }}>🌍 Histoires à Jouer</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '20px', marginTop: '10px' }}>
            {playableStories.length === 0 ? <p>Aucune histoire publiée.</p> : playableStories.map((story) => (
              <div key={story._id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', border: '3px solid #333', backgroundColor: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '2em', color: '#666' }}>
                  {story.title ? story.title.charAt(0).toUpperCase() : '?'}
                </div>
                <div style={{ textAlign: 'center', fontWeight: 'bold' }}>{story.title}</div>
                <Link to={`/play/${story._id}`} style={{ ...buttonBase, borderRadius: '20px', padding: '5px 15px' }}>Jouer ▷</Link>
              </div>
            ))}
          </div>
        </div>

        {/* DROITE : MES HISTOIRES */}
        <div style={bigBoxStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ textDecoration: 'underline', margin: 0 }}>📝 Mes Histoires</h2>
            <button onClick={() => setShowCreateModal(true)} style={{ ...buttonBase, borderRadius: '50%', width: '35px', height: '35px', fontSize: '20px', backgroundColor: '#4CAF50', color: 'white' }}>+</button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '10px' }}>
            {myStories.length === 0 ? (
              <p>Clique sur + pour créer ta première histoire !</p>
            ) : (
              myStories.map((story) => (
                <div key={story._id} style={{ borderBottom: '2px solid #333', paddingBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '1.1em' }}>{story.title}</span>
                    <span style={{ fontSize: '0.8em', padding: '2px 6px', backgroundColor: story.status === 'published' ? '#d4edda' : '#fff3cd', border: '1px solid #333', borderRadius: '4px' }}>
                      {story.status === 'published' ? 'Publié' : 'Brouillon'}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                    <Link to={`/edit/${story._id}`} style={{ ...buttonBase, fontSize: '0.8em' }}>✏️ Éditer</Link>
                    <button onClick={() => handleDelete(story._id)} style={{ ...buttonBase, fontSize: '0.8em', backgroundColor: '#ffcccc' }}>🗑️</button>
                    {story.status !== 'published' && <button onClick={() => handlePublish(story)} style={{ ...buttonBase, fontSize: '0.8em', backgroundColor: '#333', color: 'white' }}>🚀 Publier</button>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* --- MODAL SIMPLE (Juste Titre) --- */}
      {showCreateModal && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ textAlign: 'center' }}>Nouvelle Aventure</h2>
            <form onSubmit={handleCreateStory} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Titre de l'histoire :</label>
                <input 
                  type="text" 
                  required 
                  autoFocus
                  value={newStoryTitle} 
                  onChange={(e) => setNewStoryTitle(e.target.value)} 
                  style={{ ...buttonBase, width: '100%', cursor: 'text', textAlign: 'left', backgroundColor: '#eee', fontSize: '1.2em', padding: '10px' }} 
                />
              </div>
              
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} style={{ ...buttonBase, backgroundColor: '#ccc' }}>Annuler</button>
                <button type="submit" style={{ ...buttonBase, backgroundColor: '#4CAF50', color: 'white' }}>Créer !</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}