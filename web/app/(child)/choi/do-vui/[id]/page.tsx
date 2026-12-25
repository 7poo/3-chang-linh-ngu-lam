"use client";
import { notFound, useParams } from "next/navigation";
import { CauDo } from "@/components/companion/games/CauDo";
import { DoanVat } from "@/components/companion/games/DoanVat";
import { NoiTu } from "@/components/companion/games/NoiTu";
import { ThatHayBia } from "@/components/companion/games/ThatHayBia";
import { isGame } from "@/lib/companion/contract";

const PLAY = { "doan-vat": DoanVat, "cau-do": CauDo, "noi-tu": NoiTu, "that-hay-bia": ThatHayBia };

export default function GamePage() {
  const id = String(useParams().id);
  if (!isGame(id)) notFound();
  const Game = PLAY[id];
  return <Game key={id} />;
}
