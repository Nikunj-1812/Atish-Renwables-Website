import { MessageCircle, Phone } from 'lucide-react';

/**
 * Reusable WhatsApp icon composed purely from lucide-react icons
 * (MessageCircle outer bubble + centered Phone handset).
 */
export default function WhatsAppIcon({ size = 18, className = '', ...props }) {
  const phoneSize = Math.max(8, Math.round(size * 0.46));

  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
        lineHeight: 1,
      }}
      {...props}
    >
      <MessageCircle size={size} strokeWidth={2} />
      <Phone
        size={phoneSize}
        strokeWidth={2.3}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />
    </span>
  );
}
