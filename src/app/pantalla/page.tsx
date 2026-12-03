import { redirect } from "next/navigation";

/** Ítem 24: /pantalla es la misma pantalla del gimnasio que /tv (la TV autorizada con su token). */
export default function Pantalla() {
  redirect("/tv");
}
