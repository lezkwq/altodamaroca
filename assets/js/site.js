(() => {
  "use strict";

  const whatsappMessages = {
    header: "Olá! Conheci a Pousada Alto da Maroca pelo site e gostaria de conversar sobre uma reserva.",
    menu: "Olá! Encontrei a Pousada Alto da Maroca pelo site e gostaria de saber como fazer uma reserva.",
    hero: "Olá! Conheci a Pousada Alto da Maroca pelo site e gostaria de consultar a disponibilidade para uma hospedagem.",
    rooms: "Olá! Estava vendo as acomodações no site da Pousada Alto da Maroca e gostaria de saber mais sobre as opções de hospedagem.",
    location: "Olá! Encontrei a Pousada Alto da Maroca pelo site e gostaria de saber um pouco mais sobre a localização e a hospedagem.",
    faq: "Olá! Vim pelo site da Pousada Alto da Maroca e gostaria de tirar algumas dúvidas sobre a hospedagem.",
    booking: "Olá! Conheci a pousada pelo site e gostaria de planejar minha estadia. Poderiam me informar a disponibilidade e os valores?",
    floating: "Olá! Vim pelo site da Pousada Alto da Maroca e gostaria de informações sobre disponibilidade e reservas.",
    footer: "Olá! Vim pelo site da Pousada Alto da Maroca e gostaria de informações sobre a hospedagem."
  };

  function setupContactLinks() {
    const contacts = Object.fromEntries(
      Array.from(document.querySelectorAll("[data-contact-source]"), (link) => [
        link.dataset.contactSource,
        link.href
      ])
    );

    for (const link of document.querySelectorAll("[data-whatsapp]")) {
      const url = new URL(contacts.whatsapp);
      url.search = "text=" + encodeURIComponent(whatsappMessages[link.dataset.whatsapp]);
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }

    for (const link of document.querySelectorAll("[data-contact]")) {
      link.href = contacts[link.dataset.contact];
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }

    const address = document.querySelector("[data-address-source]");
    const addressCopy = document.querySelector("[data-address-copy]");
    addressCopy.replaceChildren(
      ...Array.from(address.children, (line) => line.cloneNode(true))
    );
  }

  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const booking = document.querySelector("#reservas");
  const mobileCta = document.querySelector(".mobile-cta");
  const mobileViewport = window.matchMedia("(max-width: 900px)");
  let updateRequested = false;

  function updateHeaderAndCta() {
    header.classList.toggle("is-scrolled", window.scrollY > 24);

    const belowHero = hero.getBoundingClientRect().bottom <= 0;
    const beforeBooking = booking.getBoundingClientRect().top >= window.innerHeight;
    const ctaVisible = mobileViewport.matches && belowHero && beforeBooking &&
      !document.querySelector("dialog[open]");

    if (mobileCta.classList.contains("is-visible") !== ctaVisible) {
      mobileCta.classList.toggle("is-visible", ctaVisible);
      mobileCta.inert = !ctaVisible;
      mobileCta.setAttribute("aria-hidden", String(!ctaVisible));
    }

    updateRequested = false;
  }

  function scheduleViewportUpdate() {
    if (updateRequested) {
      return;
    }
    updateRequested = true;
    requestAnimationFrame(updateHeaderAndCta);
  }

  function setupDialog(dialog) {
    const closeButton = dialog.querySelector("[data-dialog-close]");
    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) {
        return;
      }
      const area = dialog.getBoundingClientRect();
      const clickedOutside = event.clientX < area.left || event.clientX > area.right ||
        event.clientY < area.top || event.clientY > area.bottom;
      if (clickedOutside) {
        dialog.close();
      }
    });
    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("modal-open");
      scheduleViewportUpdate();
    });
  }

  function openDialog(dialog) {
    dialog.showModal();
    document.documentElement.classList.add("modal-open");
    scheduleViewportUpdate();
  }

  function setupMobileMenu() {
    const openButton = document.querySelector(".menu-toggle");
    const menu = document.querySelector(".mobile-menu");
    setupDialog(menu);
    openButton.hidden = false;

    openButton.addEventListener("click", () => {
      openDialog(menu);
      openButton.setAttribute("aria-expanded", "true");
    });
    menu.addEventListener("close", () => {
      openButton.setAttribute("aria-expanded", "false");
    });

    for (const link of menu.querySelectorAll("a")) {
      link.addEventListener("click", () => {
        menu.close();
        if (link.hash && link.origin === window.location.origin) {
          const destination = document.getElementById(link.hash.slice(1));
          destination?.focus({ preventScroll: true });
        }
      });
    }

    mobileViewport.addEventListener("change", () => {
      if (!mobileViewport.matches && menu.open) {
        menu.close();
      }
      scheduleViewportUpdate();
    });
  }

  function setupGallery() {
    const dialog = document.querySelector(".gallery-dialog");
    const viewer = dialog.querySelector(".gallery-viewer");
    const image = new Image();
    const caption = dialog.querySelector("[data-gallery-caption]");
    const thumbs = dialog.querySelector(".gallery-thumbnails");
    const entries = Array.from(document.querySelectorAll("[data-gallery-open]"));
    viewer.prepend(image);
    setupDialog(dialog);

    function showEntry(index) {
      const entry = entries[index];
      const thumbnail = entry.querySelector("img");
      image.src = entry.href;
      image.alt = thumbnail.alt;
      caption.textContent = entry.dataset.galleryOpen;
      for (const [position, button] of Array.from(thumbs.children).entries()) {
        button.setAttribute("aria-pressed", String(index === position));
      }
    }

    for (const [index, entry] of entries.entries()) {
      const button = document.createElement("button");
      const thumbImage = entry.querySelector("img").cloneNode(false);
      button.type = "button";
      button.className = "gallery-thumbnail";
      button.setAttribute("aria-label", entry.dataset.galleryOpen);
      button.setAttribute("aria-pressed", "false");
      thumbImage.alt = "";
      button.append(thumbImage);
      button.addEventListener("click", () => showEntry(index));
      thumbs.append(button);
      entry.setAttribute("aria-haspopup", "dialog");

      entry.addEventListener("click", (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
          return;
        }
        event.preventDefault();
        showEntry(index);
        openDialog(dialog);
      });
    }
  }

  function setupFaq() {
    for (const item of document.querySelectorAll(".faq-item")) {
      const summary = item.querySelector("summary");
      item.addEventListener("toggle", () => {
        if (!item.open) {
          return;
        }

        // Wait for the previous answer to close before aligning the open question.
        requestAnimationFrame(() => {
          if (item.open) {
            summary.scrollIntoView({ block: "start" });
          }
        });
      });
    }
  }

  function setupReveals() {
    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealing");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12 });

    for (const element of document.querySelectorAll("[data-reveal]")) {
      observer.observe(element);
    }
  }

  setupContactLinks();
  if (typeof HTMLDialogElement !== "undefined" && "showModal" in HTMLDialogElement.prototype) {
    setupMobileMenu();
    setupGallery();
  }
  setupFaq();
  setupReveals();
  window.addEventListener("scroll", scheduleViewportUpdate, { passive: true });
  window.addEventListener("resize", scheduleViewportUpdate, { passive: true });
  window.addEventListener("pageshow", scheduleViewportUpdate);
  updateHeaderAndCta();
})();
