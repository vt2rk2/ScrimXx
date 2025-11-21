import React from "react";
import type { Tournament } from "@/data/tournaments";
import Image from "next/image";

type Props = 
  | { tournament: Tournament }
  | {
      id: number;
      title: string;
      season: string;
      gameName: string;
      gameCode: string;
      prize: string;
      endDay: string;
      endMonth: string;
      players: number;
      imageUrl: string;
    };

export default function TournamentCard(props: Props) {
  // Handle legacy props (from Landing page)
  if (!('tournament' in props)) {
    const {
      id,
      title,
      season,
      gameName,
      gameCode,
      prize,
      endDay,
      endMonth,
      players,
      imageUrl,
    } = props;
    
    return (
      <div
        dir="rtl"
        className="relative overflow-hidden rounded-3xl bg-[#05081d] border border-indigo-500/40 shadow-[0_0_30px_rgba(0,0,0,0.6)] flex flex-col"
      >
        {/* إطار خلفي بسيط يشبه البريم */}
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.35),transparent_55%),radial-gradient(circle_at_bottom,_rgba(168,85,247,0.35),transparent_55%)] pointer-events-none" />

        {/* محتوى الكرت */}
        <div className="relative flex flex-col md:flex-row gap-4 p-4 md:p-5">
          {/* الجزء النصي (يمين) */}
          <div className="flex-1 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.15em] text-slate-400 uppercase">
                بطولة
              </p>
              <h3 className="text-lg md:text-xl font-extrabold text-white leading-tight">
                {title}{" "}
                <span className="text-xs md:text-sm text-indigo-300 font-semibold">
                  {season}
                </span>
              </h3>
            </div>

            <div className="flex flex-col gap-2 text-sm text-slate-200">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400">الجائزة</span>
                <span className="px-3 py-1 rounded-full bg-gradient-to-l from-amber-400 to-orange-500 text-slate-900 font-extrabold text-sm">
                  {prize}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs md:text-sm">
                <div className="flex flex-col items-start">
                  <span className="text-slate-400">اللعبة</span>
                  <span className="font-semibold text-slate-50 flex items-center gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-slate-900 text-[10px] tracking-[0.2em]">
                      {gameCode}
                    </span>
                    {gameName}
                  </span>
                </div>

                <div className="flex flex-col items-start">
                  <span className="text-slate-400">المشاركون</span>
                  <span className="font-semibold text-slate-50">
                    {players.toLocaleString("en-US")}
                  </span>
                </div>

                <div className="flex flex-col items-start">
                  <span className="text-slate-400">ينتهي</span>
                  <div className="px-3 py-1 rounded-2xl bg-slate-900 text-center leading-tight">
                    <div className="text-base font-extrabold text-white">
                      {endDay}
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-[0.18em]">
                      {endMonth}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* صورة اللعبة (يسار) */}
          <div className="w-full md:w-44 lg:w-48 relative">
            <div className="relative h-40 md:h-full rounded-3xl overflow-hidden border border-indigo-400/50 bg-gradient-to-br from-indigo-500 via-sky-500 to-fuchsia-500">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={title}
                className="h-full w-full object-cover object-center mix-blend-screen"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05081d] via-transparent to-transparent opacity-70" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Handle tournament prop (from Dashboard page)
  const tournament = props.tournament;
  
  return (
    <div
      style={{
        background: "#0e153a",
        borderRadius: "14px",
        padding: "16px",
        width: "280px",
        border: "1px solid #1f2a52",
      }}
    >
      {/* صورة البطولة */}
      <div
        style={{
          height: "150px",
          background: "#111a3a",
          borderRadius: "10px",
          overflow: "hidden",
          marginBottom: "12px",
          position: "relative",
        }}
      >
        {tournament.imageUrl ? (
          <Image
            src={tournament.imageUrl.startsWith('http') ? tournament.imageUrl : `http://localhost:4000${tournament.imageUrl}`}
            alt={tournament.title}
            fill
            style={{ objectFit: "cover" }}
            unoptimized={tournament.imageUrl.startsWith('http://localhost')}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#667",
              fontSize: "14px",
            }}
          >
            No Image
          </div>
        )}
      </div>

      {/* عنوان البطولة */}
      <h3 style={{ color: "white", margin: "0 0 6px" }}>{tournament.title}</h3>

      {/* اللعبة */}
      <p style={{ color: "#7aa2ff", margin: 0 }}>{tournament.game}</p>

      {/* الجائزة */}
      <p style={{ color: "#ffc947", margin: "6px 0" }}>
        الجائزة: {tournament.prize} ريال
      </p>

      {/* تاريخ البطولة */}
      <p style={{ color: "#bdbdbd", margin: 0 }}>
        التاريخ: {tournament.date}
      </p>

      {/* هل مفتوحة للجميع؟ */}
      {tournament.allowAll ? (
        <p style={{ color: "#6dffb8", marginTop: "8px" }}>مفتوحة للجميع</p>
      ) : (
        <p style={{ color: "#ff6d6d", marginTop: "8px" }}>
          الحد الأدنى للرانك: {tournament.minRank}
        </p>
      )}

      {/* زر الدخول */}
      <button
        onClick={() => {
          if (typeof window !== 'undefined') {
            const event = new CustomEvent('openJoinModal', { detail: tournament })
            window.dispatchEvent(event)
          }
        }}
        style={{
          background: "#5865F2",
          color: "white",
          border: "none",
          borderRadius: "8px",
          padding: "10px 14px",
          marginTop: "12px",
          width: "100%",
          cursor: "pointer",
        }}
      >
        Join
      </button>
    </div>
  );
}
