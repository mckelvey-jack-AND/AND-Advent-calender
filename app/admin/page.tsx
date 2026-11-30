"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { AdventData, PrizeItem } from "@/lib/advent-store";

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [data, setData] = useState<AdventData | null>(null);
  const [usersText, setUsersText] = useState("");
  const [prizes, setPrizes] = useState<PrizeItem[]>([]);
  const [statusMessage, setStatusMessage] = useState("");

  const applyStoreData = (store: AdventData) => {
    setData(store);
    setUsersText(store.users.join("\n"));
    setPrizes(store.prizes);
  };

  const fetchSchedule = useCallback(async () => {
    const res = await fetch("/api/admin", { cache: "no-store" });
    if (res.ok) {
      const store: AdventData = await res.json();
      applyStoreData(store);
      setIsUnlocked(true);
      return true;
    }
    setIsUnlocked(false);
    return false;
  }, []);

  useEffect(() => {
    fetchSchedule().finally(() => setCheckingAuth(false));
  }, [fetchSchedule]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeInput.trim() }),
      });

      if (!res.ok) {
        setError("Incorrect access code.");
        return;
      }

      setCodeInput("");
      await fetchSchedule();
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin", { method: "DELETE" });
    setIsUnlocked(false);
    setData(null);
    setStatusMessage("");
  };

  const parseUniqueUsers = (text: string) =>
    Array.from(
      new Set(
        text
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      ),
    );

  const handlePrizeChange = (
    index: number,
    field: keyof PrizeItem,
    value: string,
  ) => {
    setPrizes((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]:
                field === "quantity" ? Math.max(0, Number(value) || 0) : value,
            }
          : item,
      ),
    );
  };

  const handleAddPrizeRow = () => {
    setPrizes((prev) => [...prev, { name: "", quantity: 1 }]);
  };

  const handleRemovePrizeRow = (index: number) => {
    setPrizes((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveAndShuffle = async () => {
    const cleanUsers = parseUniqueUsers(usersText);
    const cleanPrizes = prizes
      .map((p) => ({
        name: p.name.trim(),
        quantity: Math.max(0, Math.floor(p.quantity)),
      }))
      .filter((p) => p.name.length > 0 && p.quantity > 0);

    if (
      !window.confirm(
        "Save your lists, re-shuffle all weekdays, and close all opened doors?",
      )
    ) {
      return;
    }

    setBusy(true);
    setStatusMessage("");
    try {
      const res = await fetch("/api/admin", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "shuffle",
          users: cleanUsers,
          prizes: cleanPrizes,
        }),
      });

      if (res.ok) {
        const updated: AdventData = await res.json();
        applyStoreData(updated);
        setStatusMessage("Saved and re-shuffled all weekdays on the server.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCloseAllDoors = async () => {
    setBusy(true);
    setStatusMessage("");
    try {
      const res = await fetch("/api/admin", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "close_doors" }),
      });

      if (res.ok) {
        const updated: AdventData = await res.json();
        applyStoreData(updated);
        setStatusMessage("All doors closed (winners unchanged).");
      }
    } finally {
      setBusy(false);
    }
  };

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-white text-neutral-500 flex items-center justify-center text-sm">
        Checking session...
      </main>
    );
  }

  // Passcode Gate
  if (!isUnlocked || !data) {
    return (
      <main className="min-h-screen bg-[#F6F6F6] text-[#111111] flex flex-col">
        <div className="h-1.5 w-full bg-[#d82036]" />

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-sm bg-white border border-neutral-200 rounded-2xl p-8 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#d82036]">
              Restricted
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111111] mt-1 mb-2">
              Admin Access
            </h1>
            <p className="text-sm text-neutral-600 mb-6">
              Enter the server code to manage participants, prizes, and door
              state.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Enter access code"
                autoFocus
                className="w-full px-4 py-2.5 bg-[#F6F6F6] border border-neutral-300 rounded-xl text-sm text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-colors"
              />
              {error && (
                <p className="text-xs font-medium text-[#d82036]">{error}</p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 bg-[#d82036] hover:bg-[#b81b2e] disabled:opacity-50 text-white font-semibold rounded-full text-sm transition-colors cursor-pointer"
              >
                {busy ? "Verifying..." : "Unlock Panel"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                href="/"
                className="text-xs font-semibold text-neutral-500 hover:text-[#111111] transition-colors"
              >
                ← Back to Calendar
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Unlocked Admin Dashboard
  const days = Object.keys(data.assignments)
    .map(Number)
    .sort((a, b) => a - b);
  const userCount = parseUniqueUsers(usersText).length;
  const totalPrizeQty = prizes.reduce(
    (sum, p) => (p.name.trim() ? sum + (Number(p.quantity) || 0) : sum),
    0,
  );

  return (
    <main className="min-h-screen bg-white text-[#111111]">
      <div className="h-1.5 w-full bg-[#d82036]" />

      <div className="max-w-5xl mx-auto px-6 py-10 md:py-14 space-y-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#d82036]">
              Control Panel
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] mt-1">
              Advent Admin · {data.year}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="px-4 py-2 bg-[#F6F6F6] hover:bg-neutral-200 text-[#111111] font-semibold rounded-full text-sm transition-colors"
            >
              View Calendar
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-[#111111] hover:bg-neutral-800 text-white font-semibold rounded-full text-sm transition-colors cursor-pointer"
            >
              Lock Admin
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="p-4 bg-[#F6F6F6] border-l-4 border-[#d82036] text-sm font-medium text-[#111111] rounded-r-xl">
            {statusMessage}
          </div>
        )}

        {/* Users & Prize Inventory */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Users Textarea */}
          <div>
            <label className="block text-sm font-bold text-[#111111] mb-2">
              Users ({userCount} unique — one per line)
            </label>
            <textarea
              rows={12}
              value={usersText}
              onChange={(e) => setUsersText(e.target.value)}
              className="w-full p-4 bg-[#F6F6F6] border border-neutral-200 rounded-2xl text-sm font-mono text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white transition-colors"
            />
          </div>

          {/* Prize Inventory with Quantities */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-bold text-[#111111]">
                Prize Inventory
              </label>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  totalPrizeQty < days.length
                    ? "bg-amber-100 text-amber-800"
                    : "bg-[#F6F6F6] text-neutral-600"
                }`}
              >
                {totalPrizeQty} / {days.length} days covered
              </span>
            </div>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {prizes.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) =>
                      handlePrizeChange(idx, "quantity", e.target.value)
                    }
                    aria-label="Quantity"
                    className="w-16 px-3 py-2 bg-[#F6F6F6] border border-neutral-200 rounded-xl text-sm font-bold text-center text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white"
                  />
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      handlePrizeChange(idx, "name", e.target.value)
                    }
                    placeholder="Prize name (e.g. Box of Chocolates)"
                    className="flex-1 px-3 py-2 bg-[#F6F6F6] border border-neutral-200 rounded-xl text-sm text-[#111111] focus:outline-none focus:border-[#111111] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePrizeRow(idx)}
                    aria-label="Remove prize"
                    className="px-2.5 py-2 text-neutral-400 hover:text-[#d82036] text-sm font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddPrizeRow}
              className="mt-3 self-start px-4 py-1.5 bg-[#F6F6F6] hover:bg-neutral-200 text-[#111111] font-semibold rounded-full text-xs transition-colors cursor-pointer"
            >
              + Add Prize
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleSaveAndShuffle}
            disabled={busy}
            className="px-6 py-2.5 bg-[#d82036] hover:bg-[#b81b2e] disabled:opacity-50 text-white font-semibold rounded-full text-sm transition-colors cursor-pointer"
          >
            Save &amp; Re-shuffle All {days.length} Days
          </button>
          <button
            onClick={handleCloseAllDoors}
            disabled={busy}
            className="px-6 py-2.5 bg-white hover:bg-[#F6F6F6] disabled:opacity-50 border border-[#111111] text-[#111111] font-semibold rounded-full text-sm transition-colors cursor-pointer"
          >
            Close All Doors (Keep Winners)
          </button>
        </div>

        {/* Full Schedule Table */}
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-[#111111] mb-4">
            Current {days.length}-Day Schedule
          </h2>
          <div className="overflow-x-auto border border-neutral-200 rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F6F6F6] text-neutral-500 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Winner</th>
                  <th className="px-5 py-3.5">Prize</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {days.map((day) => {
                  const entry = data.assignments[day];
                  const isOpened = data.revealedDays.includes(day);
                  return (
                    <tr key={day} className="hover:bg-[#F6F6F6]/60">
                      <td className="px-5 py-3 font-bold text-[#d82036]">
                        {String(day).padStart(2, "0")} Dec
                      </td>
                      <td className="px-5 py-3 font-semibold text-[#111111]">
                        {entry?.user ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-neutral-600">
                        {entry?.prize ?? "—"}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            isOpened
                              ? "bg-[#111111] text-white"
                              : "bg-[#F6F6F6] text-neutral-500"
                          }`}
                        >
                          {isOpened ? "Revealed" : "Hidden"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
