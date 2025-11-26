"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePostHog } from 'posthog-js/react';

export default function Home() {
  const posthog = usePostHog();
  const [boards, setBoards] = useState([]);
  const [newBoardName, setNewBoardName] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingBoard, setEditingBoard] = useState(null);
  const [editName, setEditName] = useState("");

  const fetchBoards = async () => {
    try {
      const res = await fetch("/api/boards");
      const data = await res.json();
      if (data.success) setBoards(data.data);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBoards(); }, []);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;

    const res = await fetch("/api/boards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newBoardName }),
    });
    const data = await res.json();
    if (data.success) {
      // --- TRACKING METRICS ---
      posthog.capture('board_created', { board_name: newBoardName });
      // ------------------------
      setNewBoardName("");
      fetchBoards();
    }
  };

  const handleDeleteBoard = async (boardId) => {
    if(!confirm("Sigur ștergi acest board?")) return;
    await fetch(`/api/boards?id=${boardId}`, { method: "DELETE" });

    // --- TRACKING METRICS ---
    posthog.capture('board_deleted');
    // ------------------------

    const updated = boards.filter(b => b._id !== boardId);
    setBoards(updated);
  };

  const openEditModal = (board) => {
    setEditingBoard(board);
    setEditName(board.name);
  };

  const handleUpdateBoard = async () => {
    if (!editName.trim()) return;
    await fetch(`/api/boards?id=${editingBoard._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName }),
    });
    setEditingBoard(null);
    fetchBoards();
  };

  return (
    <div className="min-h-screen bg-base-200">
      <div className="navbar bg-primary text-primary-content shadow-lg mb-8">
        <div className="container mx-auto">
          <a className="btn btn-ghost text-xl font-bold tracking-wider">Trello 🚀</a>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-base-content">Spațiile tale de lucru</h1>
            <p className="text-gray-500">Selectează un proiect sau creează unul nou</p>
          </div>

          <form onSubmit={handleCreateBoard} className="join shadow-md">
            <input
              type="text"
              placeholder="Nume proiect nou..."
              className="input input-bordered join-item w-64 focus:outline-none"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
            />
            <button type="submit" className="btn btn-primary join-item">+ Creează</button>
          </form>
        </div>

        {loading && <div className="flex justify-center mt-20"><span className="loading loading-spinner loading-lg text-primary"></span></div>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {boards.map((board) => (
            <div key={board._id} className="card bg-base-100 shadow-xl hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 border border-base-200 group">
              <figure className="h-32 bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center relative">
                 <span className="text-6xl opacity-20 text-white">📋</span>
                 <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </figure>
              <div className="card-body">
                <h2 className="card-title text-lg flex justify-between">{board.name}</h2>
                <p className="text-xs text-gray-400">Creat: {new Date(board.createdAt).toLocaleDateString()}</p>
                <div className="card-actions justify-end mt-4 items-center gap-2">
                   <button onClick={() => openEditModal(board)} className="btn btn-ghost btn-xs text-info tooltip tooltip-bottom" data-tip="Redenumește">✏️</button>
                   <button onClick={() => handleDeleteBoard(board._id)} className="btn btn-ghost btn-xs text-error tooltip tooltip-bottom" data-tip="Șterge">🗑️</button>
                  <Link href={`/boards/${board._id}`} className="btn btn-sm btn-primary ml-2">Deschide</Link>
                </div>
              </div>
            </div>
          ))}
          {!loading && boards.length === 0 && (
            <div className="col-span-full text-center py-20 opacity-50">
              <h3 className="text-2xl font-bold mb-2">Nu ai niciun board încă</h3>
              <p>Folosește formularul de sus pentru a începe!</p>
            </div>
          )}
        </div>
      </div>

      {editingBoard && (
        <dialog className="modal modal-open bg-black/50">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">Redenumește Board-ul</h3>
            <input type="text" className="input input-bordered w-full" value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus />
            <div className="modal-action">
              <button className="btn" onClick={() => setEditingBoard(null)}>Anulează</button>
              <button className="btn btn-primary" onClick={handleUpdateBoard}>Salvează</button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}