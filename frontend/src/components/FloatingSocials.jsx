
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import "./FloatingSocials.css";

export default function FloatingSocials() {
  const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || "94773122814").replace(/\D/g, "");
  const instagramUsername =
    import.meta.env.VITE_INSTAGRAM_USERNAME || "travel_with_roshan_indika";

  const message = encodeURIComponent(
    "Hello! I would like to know more about your Sri Lanka tours."
  );

  return (
    <div className="floating-socials">
      <a
        href={`https://www.instagram.com/${instagramUsername}/`}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-btn instagram-btn"
        aria-label="Instagram"
      >
        <FaInstagram />
      </a>

      <a
        href={`https://wa.me/${whatsappNumber}?text=${message}`}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-btn whatsapp-btn"
        aria-label="WhatsApp"
      >
        <FaWhatsapp />
      </a>
    </div>
  );
}
