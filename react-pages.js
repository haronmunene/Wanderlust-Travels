const h = React.createElement;

function SiteHeader() {
  const [menuOpen, setMenuOpen] = React.useState(false);

  function closeMenu() {
    setMenuOpen(false);
    document.body.classList.remove("menu-open");
  }

  function toggleMenu() {
    const nextState = !menuOpen;
    setMenuOpen(nextState);
    document.body.classList.toggle("menu-open", nextState);
  }

  React.useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") closeMenu();
    }

    function handleResize() {
      if (window.innerWidth > 760) closeMenu();
    }

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      document.body.classList.remove("menu-open");
    };
  }, []);

  const navLinks = [
    ["Home", "Home.html#top"],
    ["Destinations", "Home.html#destinations"],
    ["Tours & Packages", "Home.html#experiences"],
    ["About Us", "About.html"],
    ["Contact", "Contact.html"]
  ];

  return h("header", { className: "site-header", id: "top" },
    h("nav", { className: "navigation container", "aria-label": "Main navigation" },
      h("a", { className: "brand", href: "Home.html#top", "aria-label": "Wanderlust Travels home" },
        h("span", { className: "brand-mark", "aria-hidden": true }, "W"),
        h("span", { className: "brand-name" }, "wanderlust", h("span", null, "travels"))
      ),
      h("button", {
        className: "menu-toggle",
        type: "button",
        "aria-label": menuOpen ? "Close navigation menu" : "Open navigation menu",
        "aria-expanded": String(menuOpen),
        "aria-controls": "react-primary-menu",
        onClick: toggleMenu
      }, h("span"), h("span"), h("span")),
      h("div", { className: `nav-menu${menuOpen ? " is-open" : ""}`, id: "react-primary-menu" },
        ...navLinks.map(([label, href]) => h("a", { className: "nav-link", href, onClick: closeMenu, key: label }, label)),
        h("a", { className: "button button-primary nav-cta", href: "Home.html#trip-search", onClick: closeMenu },
          "Plan Your Trip ", h("span", { "aria-hidden": true }, "↗"))
      )
    )
  );
}

function SiteFooter() {
  const year = new Date().getFullYear();
  return h("footer", { className: "site-footer" },
    h("div", { className: "container footer-main" },
      h("div", { className: "footer-about" },
        h("a", { className: "brand brand-footer", href: "Home.html#top", "aria-label": "Wanderlust Travels home" },
          h("span", { className: "brand-mark", "aria-hidden": true }, "W"),
          h("span", { className: "brand-name" }, "wanderlust", h("span", null, "travels"))
        ),
        h("p", null, "Thoughtful journeys, meaningful moments, and a little more wonder in every mile. Your next story starts here.")
      ),
      h("div", { className: "footer-column" },
        h("h2", null, "Quick Links"),
        h("a", { href: "Home.html#top" }, "Home"),
        h("a", { href: "Home.html#destinations" }, "Destinations"),
        h("a", { href: "Home.html#experiences" }, "Tours & Packages"),
        h("a", { href: "About.html" }, "About Us"),
        h("a", { href: "Contact.html" }, "Contact")
      ),
      h("div", { className: "footer-column" },
        h("h2", null, "Popular Destinations"),
        h("a", { href: "Destination.html?place=maasai-mara" }, "Kenya"),
        h("a", { href: "Destination.html?place=zanzibar" }, "Tanzania"),
        h("a", { href: "Destination.html?place=santorini" }, "Greece"),
        h("a", { href: "Destination.html?place=bali" }, "Indonesia")
      ),
      h("div", { className: "footer-column footer-contact" },
        h("h2", null, "Get in Touch"),
        h("a", { href: "mailto:haronmunenemuriuki@gmail.com" }, "haronmunenemuriuki@gmail.com"),
        h("a", { href: "tel:+254700000000" }, "+254 700 000 000"),
        h("p", null, "Nairobi, Kenya")
      )
    ),
    h("div", { className: "container footer-bottom" },
      h("p", null, "© ", year, " Wanderlust Travels. All rights reserved."),
      h("a", { href: "Home.html#top" }, "Made for the journey ", h("span", { "aria-hidden": true }, "↑"))
    )
  );
}

function AboutPage() {
  const values = [
    ["Curiosity", "We invite travelers to explore with open minds and a genuine interest in the world."],
    ["Cultural exchange", "We believe meaningful travel starts with listening, respect, and shared experiences."],
    ["Local partnership", "We aim to support local tourism and the people who make each destination special."],
    ["Thoughtful care", "We shape journeys around personal interests, practical needs, and lasting memories."]
  ];

  return h(React.Fragment, null,
    h(SiteHeader),
    h("main", null,
      h("section", { className: "about-hero", "aria-labelledby": "about-title" },
        h("img", {
          className: "about-hero-image",
          src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=2000&q=85",
          alt: "Sunlight falling across a wide mountain valley",
          fetchPriority: "high"
        }),
        h("div", { className: "about-hero-overlay" }),
        h("div", { className: "container about-hero-content" },
          h("p", { className: "eyebrow eyebrow-light" }, h("span", { className: "eyebrow-line" }), " OUR STORY"),
          h("h1", { id: "about-title" }, "Travel that brings us closer to the world."),
          h("p", null, "Since 2020, we've helped travelers imagine journeys filled with discovery, connection, and wonder."),
          h("a", { className: "button button-accent", href: "#our-story" }, "Get to know us ", h("span", { "aria-hidden": true }, "↓"))
        )
      ),
      h("section", { className: "section about-intro-section", id: "our-story", "aria-labelledby": "our-story-title" },
        h("div", { className: "container about-intro-layout" },
          h("div", { className: "about-intro-copy" },
            h("p", { className: "eyebrow" }, h("span", { className: "eyebrow-line" }), " WHO WE ARE"),
            h("h2", { id: "our-story-title" }, "A little more wonder in every journey."),
            h("p", { className: "about-company-description" },
              "Wanderlust Travels is a travel and tourism company dedicated to making travel experiences memorable, accessible, and enjoyable. Founded in 2020, our organization connects travelers with incredible destinations, unique cultures, and unforgettable adventures through carefully designed travel packages and personalized services. Our mission is to inspire exploration, promote cultural exchange, support local tourism, and create meaningful travel experiences while contributing positively to the communities we visit."
            ),
            h("div", { className: "about-founded" },
              h("span", { className: "about-founded-mark", "aria-hidden": true }, "W"),
              h("p", null, h("strong", null, "Founded in 2020"), h("span", null, "Rooted in curiosity. Made for the journey."))
            )
          ),
          h("figure", { className: "about-intro-photo" },
            h("img", {
              src: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85",
              alt: "Traveler looking out across a scenic landscape",
              loading: "lazy"
            }),
            h("figcaption", null, "Every journey begins with a sense of possibility.")
          )
        )
      ),
      h("section", { className: "section about-purpose-section", "aria-labelledby": "purpose-title" },
        h("div", { className: "container" },
          h("div", { className: "section-heading section-heading-centered" },
            h("div", null,
              h("p", { className: "eyebrow" }, h("span", { className: "eyebrow-line" }), " WHAT GUIDES US ", h("span", { className: "eyebrow-line" })),
              h("h2", { id: "purpose-title" }, "Our purpose, our promise.")
            ),
            h("p", { className: "section-intro" }, "We want every journey to feel enriching for the traveler and considerate of the places that welcome them.")
          ),
          h("div", { className: "about-purpose-grid" },
            h("article", { className: "about-purpose-card" },
              h("span", { className: "about-purpose-icon", "aria-hidden": true }, "✧"),
              h("p", { className: "card-location" }, "OUR MISSION"),
              h("h3", null, "Inspire meaningful exploration."),
              h("p", null, "Create memorable, accessible travel experiences that encourage discovery, cultural exchange, and positive connections with local communities.")
            ),
            h("article", { className: "about-purpose-card about-purpose-featured" },
              h("span", { className: "about-purpose-icon", "aria-hidden": true }, "◎"),
              h("p", { className: "card-location" }, "OUR VISION"),
              h("h3", null, "A more connected world."),
              h("p", null, "A future where travel opens minds, celebrates different cultures, and helps destinations and communities thrive.")
            )
          )
        )
      ),
      h("section", { className: "section about-values-section", "aria-labelledby": "values-title" },
        h("div", { className: "container" },
          h("div", { className: "section-heading" },
            h("div", null,
              h("p", { className: "eyebrow" }, h("span", { className: "eyebrow-line" }), " THE WAY WE TRAVEL"),
              h("h2", { id: "values-title" }, "Our core values")
            ),
            h("p", { className: "section-intro" }, "The principles behind the journeys we design and the relationships we hope to build.")
          ),
          h("div", { className: "about-values-grid" },
            ...values.map(([title, description], index) =>
              h("article", { className: "about-value-card", key: title },
                h("span", { className: "about-value-number" }, `0${index + 1}`),
                h("h3", null, title),
                h("p", null, description)
              )
            )
          )
        )
      ),
      h("section", { className: "about-impact-section", "aria-labelledby": "impact-title" },
        h("div", { className: "container about-impact-layout" },
          h("div", null,
            h("p", { className: "eyebrow eyebrow-light" }, h("span", { className: "eyebrow-line" }), " TRAVEL WITH A POSITIVE PURPOSE"),
            h("h2", { id: "impact-title" }, "Good journeys should give something back."),
            h("p", null, "Tourism can help people connect and create opportunities in the places they visit. We aim to promote local tourism, encourage respectful cultural exchange, and support local guides and businesses through the experiences we recommend.")
          ),
          h("a", { className: "button button-accent", href: "Contact.html" }, "Plan a thoughtful journey ", h("span", { "aria-hidden": true }, "↗"))
        )
      )
    ),
    h(SiteFooter)
  );
}

function ContactPage() {
  const [formMessage, setFormMessage] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSending) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const submission = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      subject: String(formData.get("subject") || "").trim(),
      message: String(formData.get("message") || "").trim()
    };

    setIsSending(true);
    setFormMessage("Sending your message…");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission)
      });
      let result = {};
      try {
        const payload = await response.json();
        if (payload && typeof payload === "object") result = payload;
      } catch {
        result = {};
      }
      if (!response.ok) {
        setFormMessage(typeof result.error === "string" ? result.error : "We could not send your message. Please try again later.");
        return;
      }
      setFormMessage(result.message || "Your message has been sent to Wanderlust Travels.");
      form.reset();
    } catch {
      setFormMessage("We could not reach the email service. Please try again later.");
    } finally {
      setIsSending(false);
    }
  }

  return h(React.Fragment, null,
    h(SiteHeader),
    h("main", null,
      h("section", { className: "contact-hero", "aria-labelledby": "contact-title" },
        h("div", { className: "container contact-hero-content" },
          h("p", { className: "eyebrow" }, h("span", { className: "eyebrow-line" }), " LET'S START A CONVERSATION"),
          h("h1", { id: "contact-title" }, "Your next story starts with a hello."),
          h("p", null, "Tell us what kind of journey you're dreaming about. We'd love to help you explore the possibilities.")
        )
      ),
      h("section", { className: "section contact-section", "aria-labelledby": "contact-form-title" },
        h("div", { className: "container contact-layout" },
          h("section", { className: "contact-form-card" },
            h("p", { className: "eyebrow" }, h("span", { className: "eyebrow-line" }), " SEND AN ENQUIRY"),
            h("h2", { id: "contact-form-title" }, "How can we help you?"),
            h("p", null, "Share a few details and our team will receive your message by email."),
            h("form", { onSubmit: handleSubmit },
              h("div", { className: "contact-form-grid" },
                h("div", { className: "contact-field" },
                  h("label", { htmlFor: "contact-name" }, "Your name"),
                  h("input", { id: "contact-name", name: "name", type: "text", autoComplete: "name", minLength: 2, maxLength: 80, required: true })
                ),
                h("div", { className: "contact-field" },
                  h("label", { htmlFor: "contact-email" }, "Email address"),
                  h("input", { id: "contact-email", name: "email", type: "email", autoComplete: "email", maxLength: 254, required: true })
                ),
                h("div", { className: "contact-field contact-field-wide" },
                  h("label", { htmlFor: "contact-subject" }, "What would you like to discuss?"),
                  h("input", { id: "contact-subject", name: "subject", type: "text", minLength: 2, maxLength: 120, placeholder: "Planning a trip, asking a question…", required: true })
                ),
                h("div", { className: "contact-field contact-field-wide" },
                  h("label", { htmlFor: "contact-message" }, "Your message"),
                  h("textarea", { id: "contact-message", name: "message", rows: 5, minLength: 10, maxLength: 2000, placeholder: "Tell us what you have in mind…", required: true })
                )
              ),
              h("button", { className: "button button-primary", type: "submit", disabled: isSending }, isSending ? "Sending…" : "Send message ", h("span", { "aria-hidden": true }, "→")),
              h("p", { className: "contact-form-note" }, "Your message is emailed to our team. This website does not store a copy."),
              h("p", { className: "form-message contact-status", role: "status", "aria-live": "polite" }, formMessage)
            )
          ),
          h("aside", { className: "contact-info-card", "aria-labelledby": "contact-info-title" },
            h("p", { className: "eyebrow eyebrow-light" }, h("span", { className: "eyebrow-line" }), " GET IN TOUCH"),
            h("h2", { id: "contact-info-title" }, "We're here to help."),
            h("p", null, "Reach out directly and let's start shaping your next adventure."),
            h("div", { className: "contact-info-list" },
              h("div", null,
                h("span", { className: "contact-info-icon", "aria-hidden": true }, "✉"),
                h("p", null, h("strong", null, "Email us"), h("a", { href: "mailto:haronmunenemuriuki@gmail.com" }, "haronmunenemuriuki@gmail.com"))
              ),
              h("div", null,
                h("span", { className: "contact-info-icon", "aria-hidden": true }, "☎"),
                h("p", null, h("strong", null, "Call us"), h("a", { href: "tel:+254700000000" }, "+254 700 000 000"))
              ),
              h("div", null,
                h("span", { className: "contact-info-icon", "aria-hidden": true }, "⌖"),
                h("p", null, h("strong", null, "Find us"), h("span", null, "Nairobi, Kenya"))
              )
            ),
            h("p", { className: "contact-info-note" }, "Not ready to plan yet? Browse our destination guides and travel experiences for inspiration.")
          )
        )
      )
    ),
    h(SiteFooter)
  );
}

const rootElement = document.querySelector("[data-page]");
if (rootElement && window.React && window.ReactDOM) {
  const page = rootElement.dataset.page === "about" ? h(AboutPage) : h(ContactPage);
  ReactDOM.createRoot(rootElement).render(page);
}
