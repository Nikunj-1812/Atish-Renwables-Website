import React, { useEffect, useRef, useState } from "react";
import { MessageCircleMore, Phone, X } from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";
import { submitContactForm } from "../utils/api";
import { BRAND_INFO } from "../config/siteConfig";

const PHONE_NUMBER = `+${BRAND_INFO.whatsappNumber}`;
const WA_BASE = `https://wa.me/${BRAND_INFO.whatsappNumber}`;

const initialBotMessage = `Hi! I'm Atish Solar Assistant — I can help with solar estimates and a free consultation. May I know your name?`;

// Quick-action buttons shown after askRoof step
function QuickActions({ onWhatsApp, onCall, open }) {
  const tabVal = open ? 0 : -1;
  return (
    <div className="chatbot-quick-actions">
      <button
        className="chatbot-qa-btn chatbot-qa-btn--wa"
        onClick={onWhatsApp}
        aria-label="Continue on WhatsApp"
        tabIndex={tabVal}
      >
        <WhatsAppIcon size={16} />
        WhatsApp
      </button>
      <button
        className="chatbot-qa-btn chatbot-qa-btn--call"
        onClick={onCall}
        aria-label="Call now"
        tabIndex={tabVal}
      >
        <Phone size={15} aria-hidden="true" />
        Call Now
      </button>
    </div>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: initialBotMessage },
  ]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState("askName");
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [lead, setLead] = useState({
    name: "",
    city: "",
    bill: "",
    property: "",
    roof: "",
    phone: "",
  });
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const pushBot = (text, delay = 350) => {
    setTimeout(() => setMessages((m) => [...m, { from: "bot", text }]), delay);
  };

  const syncLeadToCRM = async (currentLead) => {
    try {
      const cleanedPhone = String(currentLead.phone || "").trim();
      const validPhone = /^[\d+\s()-]{7,20}$/.test(cleanedPhone)
        ? cleanedPhone
        : BRAND_INFO.phoneDisplay;
      const payload = {
        name: currentLead.name || "Chatbot User",
        phone: validPhone,
        email: BRAND_INFO.email,
        city: currentLead.city || "Not specified",
        requirement:
          String(currentLead.property || "residential").toLowerCase() ===
          "commercial"
            ? "commercial"
            : "residential",
        message: `Chatbot capture (${cleanedPhone || "Chat"}): Property type: ${currentLead.property || "N/A"}, Roof type: ${currentLead.roof || "N/A"}.`,
      };
      if (currentLead.bill && !Number.isNaN(Number(currentLead.bill))) {
        payload.monthlyBill = Number(currentLead.bill);
      }
      await submitContactForm(payload);
    } catch {
      // Non-blocking background sync
    }
  };

  const handleWhatsApp = (customLead) => {
    const l = customLead || lead;
    const msg = l.name
      ? `Hi Atish Renewables, I'm ${l.name} from ${l.city || '[City]'}. My monthly bill is ₹${l.bill || '[amount]'}. Property: ${l.property || ''}, Roof: ${l.roof || ''}. I'd like a free consultation.`
      : `Hi Atish Renewables, I'm interested in your solar solutions.`;
    window.open(WA_BASE + "?text=" + encodeURIComponent(msg), "_blank");
  };

  const handleCall = () => {
    window.open("tel:" + PHONE_NUMBER, "_self");
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    // Global keyword shortcuts
    if (/\bwhatsapp\b/i.test(trimmed)) {
      setMessages((m) => [...m, { from: "user", text: trimmed }]);
      pushBot("Opening WhatsApp chat for you...");
      setTimeout(() => handleWhatsApp(), 600);
      setInput("");
      return;
    }
    if (/\bcall\b/i.test(trimmed)) {
      setMessages((m) => [...m, { from: "user", text: trimmed }]);
      pushBot("Opening phone dialer with " + PHONE_NUMBER + "...");
      setTimeout(() => handleCall(), 600);
      setInput("");
      return;
    }

    setMessages((m) => [...m, { from: "user", text: trimmed }]);

    if (step === "askName") {
      setLead((l) => ({ ...l, name: trimmed }));
      pushBot("Nice to meet you, " + trimmed + "! Which city are you in?");
      setStep("askCity");
    } else if (step === "askCity") {
      setLead((l) => ({ ...l, city: trimmed }));
      pushBot('Thanks! What is your approximate monthly electricity bill (in ₹)?');
      setStep('askBill');
    } else if (step === 'askBill') {
      setLead((l) => ({ ...l, bill: trimmed }));
      pushBot("Is this for a Residential or Commercial property?");
      setStep("askProperty");
    } else if (step === "askProperty") {
      setLead((l) => ({ ...l, property: trimmed }));
      pushBot("What is your roof type? (RCC roof / Tin roof / Open land)");
      setStep("askRoof");
    } else if (step === "askRoof") {
      const updatedLead = { ...lead, roof: trimmed };
      setLead(updatedLead);
      pushBot(
        "Great. Please share your contact number, or use the quick options below to connect instantly.",
      );
      setShowQuickActions(true);
      setStep("askPhone");
    } else if (step === "askPhone") {
      const updatedLead = { ...lead, phone: trimmed };
      setLead(updatedLead);
      setShowQuickActions(false);
      pushBot(
        "Thanks! Would you like a free consultation on WhatsApp or should our expert call you?",
      );
      setStep("done");
      syncLeadToCRM(updatedLead);
    } else if (step === "done") {
      if (/whatsapp/i.test(trimmed)) {
        pushBot(
          "Opening WhatsApp for a quick consultation — please continue there.",
        );
        setTimeout(() => handleWhatsApp(), 400);
      } else if (/call/i.test(trimmed)) {
        pushBot("Opening phone dialer now...");
        setTimeout(() => handleCall(), 400);
      } else {
        pushBot("Thanks — our team will contact you shortly.");
      }
    }

    setInput("");
  };

  const toggleChat = () => setOpen((v) => !v);

  return (
    <div className={`chatbot-root ${open ? "chatbot-open" : ""}`}>
      {!open && (
        <button
          aria-label="Open chat"
          className="chatbot-button"
          onClick={toggleChat}
        >
          <MessageCircleMore size={20} aria-hidden="true" />
        </button>
      )}

      <div
        className="chatbot-window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chatbot-dialog-title"
        aria-hidden={!open}
      >
        <div className="chatbot-header">
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div id="chatbot-dialog-title" className="chatbot-title">Atish Solar Assistant</div>
            <div className="chatbot-sub">Free Solar Consultation &amp; Estimate</div>
          </div>
          {open && (
            <button
              className="chatbot-close"
              onClick={toggleChat}
              aria-label="Close chat"
              tabIndex={open ? 0 : -1}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="chatbot-body" ref={scrollRef}>
          <div className="chatbot-messages">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`chatbot-msg ${m.from === "bot" ? "bot" : "user"}`}
              >
                <div className="chatbot-bubble">{m.text}</div>
              </div>
            ))}
            {showQuickActions && (
              <QuickActions
                open={open}
                onWhatsApp={() => {
                  setMessages((m) => [
                    ...m,
                    { from: "user", text: "WhatsApp" },
                  ]);
                  setShowQuickActions(false);
                  pushBot(
                    "Opening WhatsApp for a quick consultation — please continue there.",
                  );
                  const updatedLead = { ...lead, phone: "WhatsApp Clicked" };
                  setLead(updatedLead);
                  setTimeout(() => handleWhatsApp(updatedLead), 400);
                  syncLeadToCRM(updatedLead);
                }}
                onCall={() => {
                  setMessages((m) => [
                    ...m,
                    { from: "user", text: "Call Now" },
                  ]);
                  setShowQuickActions(false);
                  pushBot("Opening phone dialer now...");
                  const updatedLead = { ...lead, phone: "Call Clicked" };
                  setLead(updatedLead);
                  setTimeout(() => handleCall(), 400);
                  syncLeadToCRM(updatedLead);
                }}
              />
            )}
          </div>
        </div>

        <div className="chatbot-input">
          <input
            ref={inputRef}
            aria-label="Type your message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message..."
            tabIndex={open ? 0 : -1}
          />
          <button
            className="chatbot-send"
            onClick={handleSend}
            aria-label="Send message"
            tabIndex={open ? 0 : -1}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
