import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MapPin, Quote, Star } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { getTestimonials } from "../utils/api";
import { sectionMotion, staggerContainer, staggerItem } from "../utils/motion";

export default function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    let active = true;
    getTestimonials().then((response) => {
      if (!active || !response?.success) return;
      const items =
        response?.data?.testimonials || response?.testimonials || [];
      setTestimonials(items.filter((item) => item?.isVerified));
    });
    return () => {
      active = false;
    };
  }, []);

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <motion.section
      className="section"
      aria-labelledby="verified-testimonials-heading"
      {...sectionMotion}
    >
      <div className="container">
        <SectionHeading
          eyebrow="Client feedback"
          title="Verified installation stories"
          copy="Feedback shared by customers after commissioning and handover."
        />

        <motion.div
          className="testimonials-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
        >
          {testimonials.map((item) => (
            <motion.article
              key={item._id}
              className="panel testimonial-card card-hover"
              variants={staggerItem}
            >
              <div className="testimonial-card__head">
                <span className="testimonial-card__verified">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  Verified Client
                </span>
                <div
                  className="testimonial-card__stars"
                  aria-label={`Rated ${item.rating || 5} out of 5`}
                >
                  {Array.from({
                    length: Math.max(1, Math.min(5, Number(item.rating) || 5)),
                  }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={13}
                      fill="currentColor"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              {item.imageUrl ? (
                <div className="testimonial-card__photo">
                  <img
                    src={item.imageUrl}
                    alt={`${item.clientName} solar installation`}
                    loading="lazy"
                  />
                </div>
              ) : null}

              <blockquote className="testimonial-card__quote">
                <Quote
                  size={16}
                  className="testimonial-card__quote-icon"
                  aria-hidden="true"
                />
                <p>{item.quote}</p>
              </blockquote>

              <div className="testimonial-card__footer">
                <div>
                  <strong className="testimonial-card__name">
                    {item.clientName}
                  </strong>
                  {item.roleOrCompany ? (
                    <p className="testimonial-card__role">
                      {item.roleOrCompany}
                    </p>
                  ) : null}
                </div>
                {item.location || Number(item.systemSizeKw) > 0 ? (
                  <div className="testimonial-card__meta">
                    {item.location ? (
                      <span>
                        <MapPin size={12} aria-hidden="true" />
                        {item.location}
                      </span>
                    ) : null}
                    {Number(item.systemSizeKw) > 0 ? (
                      <span>{item.systemSizeKw} kW</span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}
