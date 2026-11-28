// Mobile navigation and sticky-header state.
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#primary-menu");
const siteHeader = document.querySelector(".site-header");

function closeMenu() {
  if (!menuToggle || !navMenu) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navMenu.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
    navMenu.classList.toggle("is-open", !isExpanded);
    document.body.classList.toggle("menu-open", !isExpanded);
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

function updateHeader() {
  if (siteHeader) siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Keep native anchor navigation smooth while respecting reduced-motion preferences.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  });
});

const destinationSlugs = {
  "Maasai Mara, Kenya": "maasai-mara",
  "Zanzibar, Tanzania": "zanzibar",
  "Santorini, Greece": "santorini",
  "Bali, Indonesia": "bali"
};
const destinationSelect = document.querySelector("#destination");

if (destinationSelect) {
  const requestedDestination = new URLSearchParams(window.location.search).get("destination");
  const selectedDestination = Object.entries(destinationSlugs)
    .find(([, slug]) => slug === requestedDestination)?.[0];
  if (selectedDestination) destinationSelect.value = selectedDestination;
}

// Set date limits and validate search selections before opening the matching destination page.
const tripSearchForm = document.querySelector("#trip-search-form");
const checkInInput = document.querySelector("#check-in");
const checkOutInput = document.querySelector("#check-out");
const searchMessage = document.querySelector("#search-message");

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function updateDateLimits() {
  if (!checkInInput || !checkOutInput) return;
  const today = localDateString(new Date());
  checkInInput.min = today;
  checkOutInput.min = checkInInput.value && checkInInput.value >= today ? checkInInput.value : today;
  if (checkOutInput.value && checkOutInput.value < checkOutInput.min) {
    checkOutInput.value = "";
  }
}

if (checkInInput && checkOutInput) {
  updateDateLimits();
  checkInInput.addEventListener("change", updateDateLimits);
  checkOutInput.addEventListener("focus", updateDateLimits);
}

if (tripSearchForm && searchMessage) {
  tripSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchMessage.classList.remove("is-error");

    if (!tripSearchForm.reportValidity()) {
      searchMessage.textContent = "Please complete each field to explore your trip options.";
      searchMessage.classList.add("is-error");
      return;
    }

    updateDateLimits();
    if (checkInInput.value < localDateString(new Date())) {
      searchMessage.textContent = "Please choose a check-in date that is today or later.";
      searchMessage.classList.add("is-error");
      checkInInput.focus();
      return;
    }

    if (checkOutInput.value <= checkInInput.value) {
      searchMessage.textContent = "Check-out must be after your check-in date.";
      searchMessage.classList.add("is-error");
      checkOutInput.focus();
      return;
    }

    const destination = destinationSelect.value;
    const query = new URLSearchParams({
      place: destinationSlugs[destination],
      checkin: checkInInput.value,
      checkout: checkOutInput.value,
      travelers: document.querySelector("#travelers").value
    });
    window.location.href = `Destination.html?${query.toString()}`;
  });
}

// Fill the reusable static destination page from its URL slug.
const destinationContent = document.querySelector("[data-destination-content]");
if (destinationContent) {
  const destinations = {
    "maasai-mara": {
      name: "Maasai Mara",
      country: "Kenya · East Africa",
      tagline: "A front-row seat to the wild heart of Africa.",
      description: "Wide golden grasslands, winding rivers, and remarkable wildlife make the Maasai Mara one of Africa's most unforgettable places. Slow down for early-morning game drives, learn about Maasai culture from local hosts, and watch the landscape change in the warm evening light.",
      image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1800&q=90",
      imageAlt: "Elephants roaming across an African savanna",
      season: "July – October",
      duration: "4–6 days",
      style: "Wildlife & culture",
      highlights: ["Set out on sunrise and sunset game drives with an experienced local guide.", "Look for elephants, giraffes, big cats, and seasonal wildebeest herds.", "Visit a community-run cultural experience and learn about Maasai traditions.", "Take in the vast savanna from a scenic viewpoint or a hot-air balloon ride."],
      itinerary: [
        ["01", "Arrive in the Mara", "Settle into your camp, meet your local guide, and enjoy your first golden-hour drive."],
        ["02", "A day on the savanna", "Head out early to spot wildlife, pause for a picnic lunch, and return after an afternoon drive."],
        ["03", "Culture and open skies", "Choose a relaxed morning, connect with a local community host, and enjoy one last Mara sunset."]
      ]
    },
    zanzibar: {
      name: "Zanzibar",
      country: "Tanzania · Indian Ocean",
      tagline: "Salt air, slow days, and centuries of island stories.",
      description: "Zanzibar brings together palm-fringed beaches, warm Indian Ocean water, and the layered history of Stone Town. Spend your days swimming, sailing, and sampling island flavors, then wander through narrow old-town lanes as the sun sets over the harbor.",
      image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1800&q=90",
      imageAlt: "Turquoise tropical water breaking into white sand",
      season: "June – October",
      duration: "5–7 days",
      style: "Island & culture",
      highlights: ["Explore Stone Town's historic lanes with a local guide.", "Swim, snorkel, or sail across clear water on a traditional dhow.", "Taste fresh island spices and Swahili-inspired coastal dishes.", "Make room for a slow beach day on the island's east or north coast."],
      itinerary: [
        ["01", "Welcome to the island", "Arrive, settle into your stay, and take an easy sunset stroll along the shore."],
        ["02", "Stone Town stories", "Explore the old town, its architecture, lively markets, and rich Swahili heritage."],
        ["03", "A day on the water", "Choose a boat trip, a reef-side snorkel, or a completely unhurried beach day."]
      ]
    },
    santorini: {
      name: "Santorini",
      country: "Greece · Cyclades",
      tagline: "Whitewashed villages above the endless blue Aegean.",
      description: "Born from volcanic landscapes and shaped by island life, Santorini is all blue horizons, cliffside paths, and villages made for wandering. Discover the island beyond its famous views with a visit to an archaeological site, a quiet beach, and a family-run winery.",
      image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1800&q=90",
      imageAlt: "Whitewashed Santorini buildings above the Aegean Sea",
      season: "April – June",
      duration: "4–5 days",
      style: "Island & history",
      highlights: ["Walk a section of the caldera trail between cliffside villages.", "Explore the archaeological site at Akrotiri and the island's volcanic past.", "Sample local wines and regional dishes at an island winery.", "Find a quieter stretch of coast for a swim away from the busiest viewpoints."],
      itinerary: [
        ["01", "Arrive above the Aegean", "Get settled, wander your village, and find a lovely spot for the evening light."],
        ["02", "Villages and caldera views", "Explore the island on foot, pausing for little cafés and wide-open sea views."],
        ["03", "The island beyond the view", "Visit Akrotiri, discover local flavors, and spend a slower afternoon by the water."]
      ]
    },
    bali: {
      name: "Bali",
      country: "Indonesia · The Island of the Gods",
      tagline: "Green mornings, ocean evenings, and room to reconnect.",
      description: "Bali is an island of contrasts: emerald rice terraces and volcanic peaks, quiet temples and lively creative neighborhoods, jungle air and ocean breezes. Build a trip with space for both gentle exploration and genuine rest, guided by the island's warm hospitality.",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1800&q=90",
      imageAlt: "Lush green Balinese temple surrounded by tropical forest",
      season: "May – September",
      duration: "6–8 days",
      style: "Nature & wellbeing",
      highlights: ["Walk through the green rice terraces and meet local growers.", "Visit a temple respectfully with an experienced local guide.", "Choose a sunrise trek, waterfall walk, or a day at the beach.", "Try a Balinese cooking class and discover fresh regional ingredients."],
      itinerary: [
        ["01", "A warm island welcome", "Ease into the island, settle in, and enjoy a relaxed first evening."],
        ["02", "Temple and terrace trails", "Learn about local traditions and explore the lush landscapes around Ubud."],
        ["03", "Choose your own Bali", "Make the day yours with a waterfall walk, cooking class, beach time, or a slower pace."]
      ]
    }
  };
  const place = new URLSearchParams(window.location.search).get("place");
  const destination = Object.prototype.hasOwnProperty.call(destinations, place) ? destinations[place] : null;
  const notFound = document.querySelector("#destination-not-found");

  if (!destination) {
    destinationContent.hidden = true;
    if (notFound) notFound.hidden = false;
    document.title = "Destination Not Found | Wanderlust Travels";
  } else {
    document.title = `${destination.name} Travel Guide | Wanderlust Travels`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", destination.description);
    document.querySelector("#destination-country").textContent = destination.country;
    document.querySelector("#destination-country-label").textContent = destination.country.toUpperCase();
    document.querySelector("#destination-title").textContent = destination.name;
    document.querySelector("#destination-name-inline").textContent = destination.name;
    document.querySelector("#destination-tagline").textContent = destination.tagline;
    document.querySelector("#destination-description").textContent = destination.description;
    document.querySelector("#destination-image").src = destination.image;
    document.querySelector("#destination-image").alt = destination.imageAlt;
    document.querySelector("#destination-season").textContent = destination.season;
    document.querySelector("#destination-duration").textContent = destination.duration;
    document.querySelector("#destination-style").textContent = destination.style;
    document.querySelector("#destination-highlights").replaceChildren(
      ...destination.highlights.map((highlight) => {
        const item = document.createElement("li");
        item.textContent = highlight;
        return item;
      })
    );
    document.querySelector("#destination-itinerary").replaceChildren(
      ...destination.itinerary.map(([day, title, description]) => {
        const item = document.createElement("article");
        item.className = "itinerary-card";
        const number = document.createElement("span");
        number.className = "itinerary-day";
        number.textContent = day;
        const heading = document.createElement("h3");
        heading.textContent = title;
        const detail = document.createElement("p");
        detail.textContent = description;
        item.append(number, heading, detail);
        return item;
      })
    );

    const plannerSummary = document.querySelector("#planner-summary");
    const search = new URLSearchParams(window.location.search);
    const checkin = search.get("checkin");
    const checkout = search.get("checkout");
    const travelers = search.get("travelers");
    if (plannerSummary && checkin && checkout && travelers) {
      plannerSummary.hidden = false;
      plannerSummary.textContent = `Your demo trip idea: ${checkin} to ${checkout} · ${travelers} traveler${travelers === "1" ? "" : "s"}. No booking has been made.`;
    }

    document.querySelectorAll("[data-destination-link]").forEach((link) => {
      link.href = `Home.html?destination=${encodeURIComponent(place)}#trip-search`;
    });

    const bookingQuery = new URLSearchParams();
    bookingQuery.set("place", place);
    ["checkin", "checkout", "travelers"].forEach((key) => {
      const value = search.get(key);
      if (value) bookingQuery.set(key, value);
    });
    document.querySelectorAll("[data-booking-link]").forEach((link) => {
      link.href = `Booking.html?${bookingQuery.toString()}`;
    });
  }
}

const experiences = {
  "wildlife-safaris": {
    name: "Wildlife Safaris",
    kicker: "GET CLOSER TO THE WILD",
    tagline: "A front-row seat to the wild heart of Africa.",
    description: "Follow the rhythms of the savanna on a wildlife journey shaped around early starts, wide-open landscapes, and time to notice the small moments. These sample ideas are inspiration only; a local travel specialist would help confirm the itinerary and availability.",
    image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Safari vehicle watching wildlife on the African savanna",
    highlights: ["Set out on a guided game drive in the cool morning light.", "Learn about wildlife and conservation from local guides.", "Pause for a picnic surrounded by wide-open landscapes.", "Choose a community-led cultural visit to round out the trip."]
  },
  "beach-getaways": {
    name: "Beach Getaways",
    kicker: "FIND YOUR OWN HORIZON",
    tagline: "Soft sands, sea air, and island rhythms.",
    description: "Make room for slower days by the water, with time for swimming, local food, and discovering the stories of the coast. These ideas can help you picture a trip, but no accommodation, transport, or activities are booked through this demo.",
    image: "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Palm-lined tropical beach beside clear blue water",
    highlights: ["Find a quiet stretch of coast for an unhurried beach day.", "Explore the shoreline by boat or take a relaxed swim.", "Sample local seafood and flavors from the coast.", "Balance time to unwind with a little island exploring."]
  },
  "mountain-adventures": {
    name: "Mountain Adventures",
    kicker: "TAKE THE SCENIC ROUTE",
    tagline: "Fresh air, open trails, and a new perspective.",
    description: "Step into cooler air and explore at your own pace, from gentle scenic walks to more challenging guided routes. Good planning considers the season, experience level, and local conditions; this page is an introduction, not a confirmed itinerary.",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Sunlight over a dramatic range of mountain peaks",
    highlights: ["Follow a scenic trail with an experienced local guide.", "Take in mountain views from a comfortable walking pace.", "Discover local villages and regional food along the way.", "Plan around the right season, route, and fitness level."]
  }
};

const experienceContent = document.querySelector("[data-experience-content]");
if (experienceContent) {
  const slug = new URLSearchParams(window.location.search).get("type");
  const experience = Object.prototype.hasOwnProperty.call(experiences, slug) ? experiences[slug] : null;
  const notFound = document.querySelector("#experience-not-found");

  if (!experience) {
    experienceContent.hidden = true;
    if (notFound) notFound.hidden = false;
    document.title = "Experience Not Found | Wanderlust Travels";
  } else {
    document.title = `${experience.name} | Wanderlust Travels`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", experience.description);
    document.querySelector("#experience-breadcrumb").textContent = experience.name;
    document.querySelector("#experience-kicker").textContent = experience.kicker;
    document.querySelector("#experience-title").textContent = experience.name;
    document.querySelector("#experience-tagline").textContent = experience.tagline;
    document.querySelector("#experience-description").textContent = experience.description;
    const image = document.querySelector("#experience-image");
    image.src = experience.image;
    image.alt = experience.imageAlt;
    document.querySelector("#experience-highlights").replaceChildren(
      ...experience.highlights.map((highlight) => {
        const item = document.createElement("li");
        item.textContent = highlight;
        return item;
      })
    );
    document.querySelectorAll("[data-experience-booking-link]").forEach((link) => {
      link.href = `Booking.html?experience=${encodeURIComponent(slug)}`;
    });
  }
}

const checkoutForm = document.querySelector("#checkout-form");
if (checkoutForm) {
  const search = new URLSearchParams(window.location.search);
  const place = search.get("place");
  const experienceSlug = search.get("experience");
  const destinationNames = {
    "maasai-mara": "Maasai Mara, Kenya",
    zanzibar: "Zanzibar, Tanzania",
    santorini: "Santorini, Greece",
    bali: "Bali, Indonesia"
  };
  const tripName = document.querySelector("#checkout-trip-name");
  const tripDates = document.querySelector("#checkout-trip-dates");
  const backLink = document.querySelector("#checkout-back-link");
  const tripLabel = destinationNames[place] || experiences[experienceSlug]?.name;
  const phoneField = document.querySelector("#mpesa-phone-field");
  const phoneInput = document.querySelector("#mpesa-phone");
  const paymentMethodInputs = [...checkoutForm.querySelectorAll('input[name="payment-method"]')];
  const checkoutButton = document.querySelector("#checkout-submit");
  const checkoutMessage = document.querySelector("#checkout-message");
  const paymentReference = place || experienceSlug;
  let checkoutRequestId = "";
  let requestInProgress = false;

  if (tripLabel) tripName.textContent = tripLabel;
  if (place && destinationNames[place]) {
    backLink.href = `Destination.html?place=${encodeURIComponent(place)}`;
  } else if (experienceSlug && experiences[experienceSlug]) {
    backLink.href = `Experience.html?type=${encodeURIComponent(experienceSlug)}`;
  }

  const checkin = search.get("checkin");
  const checkout = search.get("checkout");
  const travelers = search.get("travelers");
  const tripDetails = [];
  if (checkin && checkout) tripDetails.push(`${checkin} to ${checkout}`);
  if (travelers && /^[1-5]$/.test(travelers)) {
    tripDetails.push(`${travelers} traveler${travelers === "1" ? "" : "s"}`);
  }
  if (tripDetails.length) tripDates.textContent = tripDetails.join(" · ");

  function updatePaymentMethod() {
    const isMpesa = checkoutForm.querySelector('input[name="payment-method"]:checked')?.value === "M-Pesa";
    phoneField.hidden = !isMpesa;
    phoneInput.required = isMpesa;
    checkoutButton.disabled = !isMpesa || requestInProgress;
    checkoutButton.firstChild.textContent = isMpesa
      ? `${checkoutRequestId ? "Check sandbox payment" : "Send sandbox prompt"} `
      : "M-Pesa only ";
    if (!isMpesa) {
      checkoutMessage.textContent = "Bank transfer is not configured. Choose M-Pesa sandbox to continue.";
    } else if (checkoutMessage.textContent.startsWith("Bank transfer is not configured.")) {
      checkoutMessage.textContent = "";
    }
  }

  paymentMethodInputs.forEach((input) => input.addEventListener("change", updatePaymentMethod));
  updatePaymentMethod();

  async function getPaymentStatus() {
    const response = await fetch(`/api/mpesa/status/${encodeURIComponent(checkoutRequestId)}`);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not check the M-Pesa sandbox status.");
    return result.status;
  }

  async function waitForPaymentStatus() {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 3000));
      const status = await getPaymentStatus();
      if (status === "completed") {
        checkoutMessage.textContent = "The M-Pesa sandbox confirmed the KES 1 test payment. No real money was charged.";
        checkoutButton.disabled = true;
        checkoutButton.textContent = "Sandbox test confirmed";
        return;
      }
      if (status === "failed") {
        checkoutMessage.textContent = "The M-Pesa sandbox did not complete the test payment. Check the phone prompt before trying again.";
        checkoutButton.disabled = false;
        checkoutButton.textContent = "Try sandbox payment again";
        checkoutRequestId = "";
        return;
      }
    }

    checkoutMessage.textContent = "The sandbox request is still pending. Check your phone; use the button to safely check this same request again.";
    checkoutButton.disabled = false;
    checkoutButton.textContent = "Check sandbox payment";
  }

  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!checkoutForm.reportValidity()) return;
    const selectedMethod = checkoutForm.querySelector('input[name="payment-method"]:checked').value;
    if (selectedMethod !== "M-Pesa") {
      checkoutMessage.textContent = "Bank transfer is not configured. Choose M-Pesa sandbox or contact Wanderlust Travels.";
      return;
    }
    if (requestInProgress) return;
    if (!paymentReference) {
      checkoutMessage.textContent = "Return to a destination or experience page and choose payment options to start a sandbox request.";
      return;
    }

    requestInProgress = true;
    checkoutButton.disabled = true;
    checkoutMessage.textContent = "Connecting to the M-Pesa sandbox…";

    const request = checkoutRequestId
      ? getPaymentStatus()
      : fetch("/api/mpesa/stk-push", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phoneNumber: phoneInput.value, reference: paymentReference })
        }).then(async (response) => {
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "Could not start the M-Pesa sandbox request.");
          checkoutRequestId = result.checkoutRequestId;
          checkoutMessage.textContent = `${result.message} Test amount: KES ${result.amountKes}.`;
          return result.status;
        });

    request
      .then(async (status) => {
        if (status === "completed") {
          checkoutMessage.textContent = "The M-Pesa sandbox confirmed the KES 1 test payment. No real money was charged.";
          checkoutButton.textContent = "Sandbox test confirmed";
          return;
        }
        if (status === "failed") {
          checkoutMessage.textContent = "The M-Pesa sandbox did not complete the test payment. Check the phone prompt before trying again.";
          checkoutRequestId = "";
          checkoutButton.disabled = false;
          checkoutButton.textContent = "Try sandbox payment again";
          return;
        }
        await waitForPaymentStatus();
      })
      .catch((error) => {
        checkoutMessage.textContent = error instanceof Error ? error.message : "The M-Pesa sandbox is temporarily unavailable.";
        checkoutButton.disabled = false;
        checkoutButton.textContent = checkoutRequestId ? "Check sandbox payment" : "Retry sandbox prompt";
      })
      .finally(() => {
        requestInProgress = false;
        if (checkoutRequestId && checkoutButton.textContent === "Check sandbox payment") {
          checkoutButton.disabled = false;
        }
      });
  });
}

// Validate the address locally and show a clear demo-only confirmation.
const newsletterForm = document.querySelector("#newsletter-form");
const emailInput = document.querySelector("#newsletter-email");
const newsletterMessage = document.querySelector("#newsletter-message");

if (newsletterForm && emailInput && newsletterMessage) {
  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    newsletterMessage.classList.remove("is-error", "is-success");

    if (!emailInput.validity.valid || !emailInput.value.trim()) {
      newsletterMessage.textContent = "Please enter a valid email address.";
      newsletterMessage.classList.add("is-error");
      emailInput.focus();
      return;
    }

    newsletterMessage.textContent = "Thanks for your interest! This demo does not send or store your email.";
    newsletterMessage.classList.add("is-success");
    newsletterForm.reset();
  });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());
