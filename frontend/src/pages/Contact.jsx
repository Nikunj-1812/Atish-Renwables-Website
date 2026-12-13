import HeroSection from '../components/HeroSection';
import ContactForm from '../components/ContactForm';

export default function Contact() {
  return (
    <>
      <HeroSection
        eyebrow="Contact"
        title="Get in Touch"
        copy="Share your solar requirements and our team will guide you on the right next step, whether for a residential rooftop or an industrial EPC project."
        image="/contact.webp"
        isHomePage={false}
      />
      <ContactForm />
    </>
  );
}
