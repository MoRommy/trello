"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { usePostHog } from 'posthog-js/react';

export default function BoardPage() {
  const posthog = usePostHog();
  const params = useParams();
  const boardId = params.id;

  const [boardName, setBoardName] = useState("Se încarcă...");
  const [lists, setLists] = useState([]);
  const [newListName, setNewListName] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedCard, setSelectedCard] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchBoardDetails = async () => {
    if (!boardId) return;
    try {
        const res = await fetch(`/api/boards?id=${boardId}`);
        const data = await res.json();
        if (data.success && data.data) setBoardName(data.data.name);
    } catch (error) { console.error(error); }
  };

  const fetchLists = async () => {
    if (!boardId) return;
    try {
      const res = await fetch(`/api/lists?boardId=${boardId}`);
      const data = await res.json();
      if (data.success) setLists(data.data);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBoardDetails(); fetchLists(); }, [boardId]);

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newListName, boardId: boardId }),
    });

    // --- METRIC ---
    posthog.capture('list_created', { board_id: boardId });
    // --------------

    setNewListName("");
    fetchLists();
  };

  const handleDeleteList = async (listId) => {
    if(!confirm("Ștergi lista?")) return;
    await fetch(`/api/lists?id=${listId}`, { method: "DELETE" });
    fetchLists();
  };

  const handleUpdateListName = async (listId, newName) => {
      await fetch(`/api/lists?id=${listId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newName }),
      });
      fetchLists();
  };

  const openCardModal = (card) => {
    setSelectedCard({ ...card });
    setIsModalOpen(true);
  };

  const handleUpdateCard = async () => {
    if (!selectedCard.title.trim()) return;
    await fetch(`/api/cards?id=${selectedCard._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: selectedCard.title, description: selectedCard.description }),
    });
    window.location.reload();
  };

  const handleDeleteCard = async () => {
    if(!confirm("Ștergi cardul?")) return;
    await fetch(`/api/cards?id=${selectedCard._id}`, { method: "DELETE" });
    window.location.reload();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-base-200"><span className="loading loading-spinner loading-lg text-primary"></span></div>;

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 overflow-hidden">
      <div className="navbar bg-black/20 text-white backdrop-blur-sm px-4 shrink-0 shadow-md">
        <div className="flex-1 flex items-center gap-4">
          <Link href="/" className="btn btn-sm btn-ghost gap-2 text-white hover:bg-white/20">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
            Dashboard
          </Link>
          <div className="h-6 w-px bg-white/30 mx-2"></div>
          <h1 className="font-bold text-xl tracking-wide">{boardName}</h1>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden p-6">
        <div className="flex items-start gap-6 h-full">
          {lists.map((list) => (
            <ListColumn
              key={list._id}
              list={list}
              onDeleteList={() => handleDeleteList(list._id)}
              onUpdateListName={handleUpdateListName}
              onOpenCard={openCardModal}
              posthog={posthog}
            />
          ))}
          <div className="w-80 shrink-0">
            <form onSubmit={handleCreateList} className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 hover:bg-white/20 transition-colors">
              <input type="text" placeholder="+ Adaugă o listă nouă..." className="input input-sm w-full bg-transparent text-white placeholder-gray-200 border-white/30 focus:bg-white/20 focus:text-white mb-2" value={newListName} onChange={(e) => setNewListName(e.target.value)} />
              <button type="submit" className="btn btn-sm btn-primary w-full shadow-lg">Adaugă Listă</button>
            </form>
          </div>
        </div>
      </div>

      {isModalOpen && selectedCard && (
        <dialog className="modal modal-open bg-black/60 backdrop-blur-sm">
          <div className="modal-box w-11/12 max-w-2xl shadow-2xl">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-bold text-2xl text-primary">Editare Card</h3>
              <button onClick={() => setIsModalOpen(false)} className="btn btn-sm btn-circle btn-ghost">✕</button>
            </div>
            <div className="form-control w-full mb-4">
              <label className="label"><span className="label-text font-semibold">Titlu</span></label>
              <input type="text" className="input input-bordered w-full text-lg font-bold" value={selectedCard.title} onChange={(e) => setSelectedCard({...selectedCard, title: e.target.value})} />
            </div>
            <div className="form-control w-full mb-6">
              <label className="label"><span className="label-text font-semibold">Descriere</span></label>
              <textarea className="textarea textarea-bordered h-32 text-base leading-relaxed" placeholder="Adaugă detalii despre acest task..." value={selectedCard.description || ""} onChange={(e) => setSelectedCard({...selectedCard, description: e.target.value})}></textarea>
            </div>
            <div className="modal-action flex justify-between">
              <button onClick={handleDeleteCard} className="btn btn-error btn-outline gap-2">🗑️ Șterge</button>
              <div className="flex gap-2">
                <button onClick={() => setIsModalOpen(false)} className="btn btn-ghost">Anulează</button>
                <button onClick={handleUpdateCard} className="btn btn-primary px-8">Salvează Modificările</button>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}

function ListColumn({ list, onDeleteList, onUpdateListName, onOpenCard, posthog }) {
  const [cards, setCards] = useState([]);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(list.name);

  const fetchCards = async () => {
    const res = await fetch(`/api/cards?listId=${list._id}`);
    const data = await res.json();
    if (data.success) setCards(data.data);
  };

  useEffect(() => { fetchCards(); }, [list._id]);

  const handleAddCard = async (e) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newCardTitle, listId: list._id }),
    });

    // --- METRIC ---
    posthog.capture('card_created', { list_id: list._id });
    // --------------

    setNewCardTitle("");
    fetchCards();
  };

  const saveListName = () => {
      if (editedName.trim() !== list.name) {
          onUpdateListName(list._id, editedName);
      }
      setIsEditing(false);
  }

  return (
    <div className="w-80 bg-base-200 rounded-xl shrink-0 shadow-xl flex flex-col max-h-full border border-base-300/50">
      <div className="p-3 font-bold text-gray-700 flex justify-between items-center border-b border-gray-200 min-h-[50px]">
        {isEditing ? (
            <input type="text" className="input input-xs input-bordered w-full mr-2" value={editedName} onChange={(e) => setEditedName(e.target.value)} onBlur={saveListName} onKeyDown={(e) => e.key === 'Enter' && saveListName()} autoFocus />
        ) : (
            <div className="text-sm uppercase tracking-wider text-gray-700 cursor-pointer hover:bg-gray-300/50 px-2 py-1 rounded w-full" onClick={() => setIsEditing(true)} title="Click pentru a redenumi">{list.name}</div>
        )}
        <div className="dropdown dropdown-end">
            <button tabIndex={0} className="btn btn-xs btn-ghost btn-circle">•••</button>
            <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-32">
                <li><a onClick={() => setIsEditing(true)}>🖊️ Redenumește</a></li>
                <li><a onClick={onDeleteList} className="text-error">🗑️ Șterge</a></li>
            </ul>
        </div>
      </div>
      <div className="p-3 flex-1 overflow-y-auto min-h-[50px] space-y-3 custom-scrollbar">
        {cards.map(card => (
          <div key={card._id} onClick={() => onOpenCard(card)} className="card bg-base-100 shadow-sm hover:shadow-md cursor-pointer border border-transparent hover:border-primary/20 transition-all p-3 group relative">
            <div className="font-medium text-gray-800 break-words">{card.title}</div>
            {card.description && <div className="mt-2 text-xs text-gray-400 flex items-center gap-1"><span>📝</span></div>}
          </div>
        ))}
      </div>
      <div className="p-3 mt-auto">
        <form onSubmit={handleAddCard}>
          <div className="join w-full">
             <input type="text" placeholder="Titlu card..." className="input input-sm input-bordered join-item w-full focus:outline-none" value={newCardTitle} onChange={(e) => setNewCardTitle(e.target.value)} />
             <button type="submit" className="btn btn-sm btn-neutral join-item">+</button>
          </div>
        </form>
      </div>
    </div>
  );
}