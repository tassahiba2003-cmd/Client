import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function StoryEditor() {
  const { storyId } = useParams();
  const navigate = useNavigate();

  // --- ÉTATS ---
  const [story, setStory] = useState(null);
  const [pages, setPages] = useState([]);
  const [allChoices, setAllChoices] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState(null);
  const [loading, setLoading] = useState(true);

  // États d'édition
  const [newChoiceText, setNewChoiceText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [firstPageContent, setFirstPageContent] = useState("C'est le début de l'histoire...");

  // --- 1. CHARGEMENT ---
  useEffect(() => {
    fetchStoryDetails();
  }, [storyId]);

  const fetchStoryDetails = async () => {
    try {
      const response = await api.get(`/stories/${storyId}`);
      console.log("📡 Données reçues :", response.data);
      
      const { story, pages, choices } = response.data;
      setStory(story);
      setPages(pages);
      setAllChoices(choices);
      
      // Sélection automatique de la page
      // Si selectedPageId est null, on essaie de trouver une page par défaut
      if (!selectedPageId) {
        if (story.startPageId) {
          setSelectedPageId(story.startPageId);
        } else if (pages.length > 0) {
          setSelectedPageId(pages[0]._id);
        }
      }
      setLoading(false);
    } catch (error) {
      console.error("❌ Erreur chargement:", error);
      setLoading(false);
    }
  };

  const currentPage = pages.find(p => p._id === selectedPageId);
  const currentChoices = allChoices.filter(c => c.fromPage === selectedPageId);

  // --- 2. ACTIONS ---

  const handleUpdateStoryTitle = async (newTitle) => {
    setStory({ ...story, title: newTitle });
    try { await api.put(`/stories/${storyId}`, { title: newTitle }); } catch (e) { console.error(e); }
  };

  const handleUpdatePage = async () => {
    if (!currentPage) return;
    setIsSaving(true);
    try {
      await api.put(`/stories/${storyId}/pages/${selectedPageId}`, {
        content: currentPage.content,
        isEnding: currentPage.isEnding
      });
      setTimeout(() => setIsSaving(false), 800);
    } catch (e) { 
      console.error(e); 
      setIsSaving(false);
      alert("⚠️ Erreur sauvegarde !");
    }
  };

  // --- CRÉATION DE LA PREMIÈRE PAGE (CORRIGÉE) ---
  const handleCreateFirstPage = async () => {
    if (!firstPageContent.trim()) {
      alert("Le texte ne peut pas être vide !");
      return;
    }
    setIsCreating(true);
    try {
      // 1. Appel API pour créer la page
      const res = await api.post(`/stories/${storyId}/pages`, {
        content: firstPageContent,
        isEnding: false
      });
      
      const newPage = res.data;
      console.log("✅ Page créée :", newPage);

      // 2. MISE À JOUR CRITIQUE DES ÉTATS
      // On ajoute la nouvelle page à la liste
      setPages([newPage]);
      // On la sélectionne immédiatement
      setSelectedPageId(newPage._id);
      
      // 3. On met à jour l'histoire pour dire "Hey, maintenant tu as une page de début !"
      // (Optionnel mais propre : on recharge l'histoire pour avoir le startPageId à jour)
      const storyRes = await api.get(`/stories/${storyId}`);
      setStory(storyRes.data.story);

    } catch (e) { 
      console.error("❌ Erreur création page :", e);
      alert("Erreur technique : " + (e.response?.data?.message || e.message));
    } finally {
      setIsCreating(false);
    }
  };

  const handleAddChoice = async (e) => {
    e.preventDefault();
    if (!newChoiceText.trim()) return;

    try {
      // 1. Créer page destination
      const pageRes = await api.post(`/stories/${storyId}/pages`, {
        content: `(Suite : "${newChoiceText}") ...`,
        isEnding: false
      });
      const newPage = pageRes.data;
      
      // 2. Créer le lien
      const choiceRes = await api.post(`/stories/${storyId}/pages/${selectedPageId}/choices`, {
        text: newChoiceText,
        toPageId: newPage._id
      });
      const newChoice = choiceRes.data;

      // 3. Mise à jour locale (Optimiste et Sûre)
      setPages(prev => [...prev, newPage]);
      setAllChoices(prev => [...prev, newChoice]);
      setNewChoiceText('');

    } catch (e) { 
        console.error("❌ Erreur ajout choix :", e); 
        alert("Erreur lors de l'ajout du choix."); 
    }
  };

  const handleDeleteChoice = async (choiceId) => {
    if(!window.confirm("Supprimer ce choix ?")) return;
    try {
      await api.delete(`/stories/${storyId}/pages/${selectedPageId}/choices/${choiceId}`);
      setAllChoices(prev => prev.filter(c => c._id !== choiceId));
    } catch (e) { console.error(e); }
  };

  // --- STYLES ---
  const commonStyle = { fontFamily: '"Comic Sans MS", "cursive", sans-serif', border: '3px solid #333', borderRadius: '8px', backgroundColor: '#fff' };
  const inputStyle = { ...commonStyle, padding: '10px', width: '100%', border: '2px solid #333', boxSizing: 'border-box' };
  const btnStyle = { ...commonStyle, padding: '8px 15px', cursor: 'pointer', backgroundColor: '#333', color: '#fff', border: '3px solid #333', fontWeight: 'bold' };

  if (loading) return <div style={{textAlign:'center', marginTop: '50px', fontSize: '1.5em'}}>Chargement...</div>;

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 60px)', backgroundColor: '#F0EAD6', padding: '20px', gap: '20px', boxSizing: 'border-box' }}>
      
      {/* --- COLONNE GAUCHE : PLAN --- */}
      <div style={{ ...commonStyle, width: '300px', display: 'flex', flexDirection: 'column', padding: '10px', backgroundColor: '#fdfdfd' }}>
        <h3 style={{ textAlign: 'center', borderBottom: '2px dashed #ccc', paddingBottom: '10px', margin: '0 0 10px 0' }}>
          📑 Plan
        </h3>
        
        <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {pages.length === 0 ? (
            <p style={{ textAlign: 'center', fontStyle: 'italic', color: '#666', marginTop: '20px' }}>
              Aucune page.
            </p>
          ) : (
            <>
              {story?.startPageId && (
                 <div 
                    onClick={() => setSelectedPageId(story.startPageId)}
                    style={{ 
                        padding: '10px', cursor: 'pointer', borderRadius: '4px', 
                        backgroundColor: story.startPageId === selectedPageId ? '#333' : '#e0f7fa',
                        color: story.startPageId === selectedPageId ? '#fff' : '#006064',
                        border: '2px solid #006064', fontWeight: 'bold', textAlign: 'center'
                    }}
                 >
                    🏠 Scène de départ
                 </div>
              )}
              <div style={{ marginTop: '10px', fontSize: '0.9em', color: '#666' }}>Toutes les scènes :</div>
              {pages.map((p, index) => (
                <div 
                  key={p._id} 
                  onClick={() => setSelectedPageId(p._id)}
                  style={{ 
                    padding: '8px', cursor: 'pointer', borderRadius: '4px', fontSize: '0.9em',
                    backgroundColor: p._id === selectedPageId ? '#333' : '#eee',
                    color: p._id === selectedPageId ? '#fff' : '#333',
                    borderLeft: p.isEnding ? '5px solid #d32f2f' : '5px solid #ccc',
                    marginLeft: '5px'
                  }}
                >
                  {index + 1}. {p.content ? p.content.substring(0, 25) : 'Sans texte'}...
                  {p.isEnding && " (FIN)"}
                </div>
              ))}
            </>
          )}
        </div>
        
        <button onClick={() => navigate('/')} style={{ marginTop: '10px', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'underline', fontWeight: 'bold' }}>
          ← Retour Accueil
        </button>
      </div>

      {/* --- COLONNE DROITE : ÉDITEUR --- */}
      <div style={{ ...commonStyle, flex: 1, padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
        
        {/* TITRE */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
            <span style={{ fontSize: '1.5em' }}>📚</span>
            <input 
                type="text" 
                value={story?.title || ''} 
                onChange={(e) => setStory({...story, title: e.target.value})}
                onBlur={(e) => handleUpdateStoryTitle(e.target.value)}
                style={{ ...inputStyle, fontSize: '1.5em', fontWeight: 'bold', border: 'none', background: 'transparent', padding: 0 }} 
            />
        </div>

        {/* CONTENU VARIABLE */}
        {pages.length === 0 ? (
          // CAS : INITIALISATION
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', border: '2px dashed #ccc', borderRadius: '8px', padding: '20px', backgroundColor: '#fafafa' }}>
            <h3>🚀 Commençons l'aventure !</h3>
            <p>Cette histoire est vide. Écrivez la toute première scène ci-dessous :</p>
            <textarea 
              value={firstPageContent}
              onChange={(e) => setFirstPageContent(e.target.value)}
              style={{ ...inputStyle, height: '100px', margin: '10px 0', maxWidth: '600px', fontSize: '1.1em' }}
            />
            <button 
              onClick={handleCreateFirstPage} 
              disabled={isCreating}
              style={{ ...btnStyle, width: '100%', maxWidth: '300px', backgroundColor: isCreating ? '#999' : '#4CAF50', fontSize: '1.1em', cursor: isCreating ? 'wait' : 'pointer' }}
            >
              {isCreating ? "Création en cours..." : "Créer la scène de départ"}
            </button>
          </div>
        ) : currentPage ? (
          // CAS : ÉDITION NORMALE
          <>
            <div>
              <label style={{ fontWeight: 'bold', marginBottom: '5px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>✍️ Récit de la scène :</span>
                  <span style={{ fontSize: '0.8em', color: isSaving ? 'orange' : 'green', fontWeight: 'bold' }}>
                    {isSaving ? "⏳ Sauvegarde..." : "✅ Enregistré"}
                  </span>
              </label>
              <textarea 
                value={currentPage.content}
                onChange={(e) => {
                  // Mise à jour locale du contenu de la page pour fluidité
                  setPages(prev => prev.map(p => p._id === currentPage._id ? { ...p, content: e.target.value } : p));
                }}
                onBlur={handleUpdatePage}
                style={{ ...inputStyle, flex: 1, minHeight: '200px', fontFamily: 'inherit', lineHeight: '1.6', fontSize: '1.1em', resize: 'vertical' }}
              />
            </div>

            <div style={{ marginTop: '20px', padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px', border: '2px dashed #ccc' }}>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 'bold', color: currentPage.isEnding ? '#d32f2f' : '#333' }}>
                        <input 
                        type="checkbox" 
                        checked={currentPage.isEnding}
                        onChange={(e) => {
                            const newVal = e.target.checked;
                            setPages(prev => prev.map(p => p._id === currentPage._id ? { ...p, isEnding: newVal } : p));
                            api.put(`/stories/${storyId}/pages/${selectedPageId}`, { content: currentPage.content, isEnding: newVal });
                        }}
                        style={{ width: '20px', height: '20px' }}
                        />
                        🛑 Cette scène est une FIN (Game Over ou Victoire)
                    </label>
                </div>

                {!currentPage.isEnding && (
                    <div>
                        <h4 style={{ margin: '0 0 15px 0', textDecoration: 'underline' }}>🔀 Choix possibles pour le joueur :</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {currentChoices.map(c => (
                                <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ flex: 1, padding: '10px', backgroundColor: '#fff', border: '2px solid #333', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 'bold' }}>➡️ {c.text}</span>
                                        <span style={{ fontSize: '0.8em', color: '#888' }}>Mène vers une nouvelle scène</span>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            const targetId = typeof c.toPage === 'object' ? c.toPage._id : c.toPage;
                                            setSelectedPageId(targetId);
                                        }}
                                        style={{ ...btnStyle, fontSize: '0.9em', backgroundColor: '#fff', color: '#333' }}
                                    >
                                        ✏️ Écrire la suite
                                    </button>
                                    <button onClick={() => handleDeleteChoice(c._id)} style={{ cursor: 'pointer', background: 'transparent', border: 'none', fontSize: '1.2em', color: 'red' }}>✖</button>
                                </div>
                            ))}
                        </div>

                        <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                            <input 
                                type="text" 
                                placeholder="Texte du nouveau choix (ex: Ouvrir le coffre)"
                                value={newChoiceText}
                                onChange={(e) => setNewChoiceText(e.target.value)}
                                style={{ ...inputStyle, margin: 0 }}
                            />
                            <button onClick={handleAddChoice} style={{ ...btnStyle, backgroundColor: '#4CAF50', border: 'none', whiteSpace: 'nowrap' }}>
                                + Ajouter ce choix
                            </button>
                        </div>
                    </div>
                )}
            </div>
          </>
        ) : (
          <p>Sélectionnez une scène à gauche.</p>
        )}
      </div>

    </div>
  );
}