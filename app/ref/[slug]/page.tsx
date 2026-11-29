"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

export default function RefPage() {
  const router = useRouter();
  const params = useParams();
  const rawSlug = params?.slug;
  const slug = Array.isArray(rawSlug) ? rawSlug.join("/") : rawSlug;

  useEffect(() => {
    const resolveLink = async () => {
      try {
        const response = await fetch(`/api-proxy/marketing/resolve/${slug}/`);

        if (!response.ok) throw new Error("Link inválido");

        const data = await response.json();

        // Guardar huella del embajador (Cookie + localStorage por 30 días) si sigue activo
        if (data.codigo_embajador) {
          document.cookie = `palenque_ref=${data.codigo_embajador}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=Lax`;
          localStorage.setItem("palenque_ref", data.codigo_embajador);
        }

        if (data.es_expirado) {
          localStorage.removeItem("promo_cupon");
          if (data.tipo === "SERVICE" && data.id_destino) {
            sessionStorage.setItem(
              "palenque_expired_promo_notice",
              JSON.stringify({
                serviceId: Number(data.id_destino),
                titulo: data.titulo_campana || "",
                mensaje:
                  data.mensaje_aviso ||
                  "Esta oferta flash ya finalizó, pero aún puedes reservar esta experiencia a su tarifa regular.",
              }),
            );
          }
        } else if (data.cupon) {
          localStorage.setItem("promo_cupon", data.cupon);
          sessionStorage.removeItem("palenque_expired_promo_notice");
        } else {
          localStorage.removeItem("promo_cupon");
        }

        // Redirección limpia reemplazando el historial para que el botón Atrás no regrese al loader
        if (data.tipo === "SERVICE" && data.id_destino) {
          router.replace(`/s/${data.id_destino}`);
        } else if (data.tipo === "ROUTE") {
          router.replace(`/?tab=rutas`);
        } else {
          router.replace("/");
        }
      } catch (error) {
        console.error("Error resolviendo enlace de recomendación:", error);
        router.replace("/");
      }
    };

    if (slug) {
      resolveLink();
    }
  }, [slug, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#fafaf8] px-4">
      <div className="p-8 bg-white border border-[#aeb6a1]/50 rounded-3xl shadow-sm max-w-sm w-full flex flex-col items-center text-center">
        <div className="w-14 h-14 border-4 border-[#105238] border-t-[#8ee01a] rounded-full animate-spin" />
        <h2 className="mt-6 text-xl font-extrabold text-[#105238]">
          Abriendo experiencia recomendada
        </h2>
        <p className="text-neutral-600 text-sm mt-2 leading-relaxed">
          Estamos preparando todos los detalles en{" "}
          <span className="font-bold text-[#105238]">PalenqueGo</span>
        </p>
      </div>
    </div>
  );
}
