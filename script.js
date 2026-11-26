"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");

if (menuToggle && primaryNavigation) {
	const setMenuOpen = (isOpen) => {
		menuToggle.setAttribute("aria-expanded", String(isOpen));
		menuToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
		primaryNavigation.classList.toggle("is-open", isOpen);
	};

	menuToggle.addEventListener("click", () => {
		const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
		setMenuOpen(!isOpen);
	});

	primaryNavigation.addEventListener("click", (event) => {
		if (event.target.closest("a")) {
			setMenuOpen(false);
		}
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
			setMenuOpen(false);
			menuToggle.focus();
		}
	});

	const desktopNavigation = window.matchMedia("(min-width: 1021px)");
	desktopNavigation.addEventListener("change", (event) => {
		if (event.matches) {
			setMenuOpen(false);
		}
	});
}

const galleryGrid = document.querySelector(".gallery__grid");
const galleryViewer = document.querySelector("#gallery-viewer");

if (galleryGrid && galleryViewer && typeof galleryViewer.showModal === "function") {
	const galleryViewerImage = galleryViewer.querySelector(".gallery-viewer__image");
	const galleryViewerCaption = galleryViewer.querySelector(".gallery-viewer__caption");
	const galleryViewerClose = galleryViewer.querySelector(".gallery-viewer__close");

	galleryGrid.addEventListener("click", (event) => {
		if (!(event.target instanceof Element)) {
			return;
		}

		const imageButton = event.target.closest("[data-gallery-open]");

		if (!imageButton) {
			return;
		}

		galleryViewerImage.src = imageButton.dataset.fullSrc;
		galleryViewerImage.alt = imageButton.dataset.imageAlt;
		galleryViewerCaption.textContent = imageButton.dataset.caption;
		galleryViewer.showModal();
	});

	galleryViewerClose.addEventListener("click", () => {
		galleryViewer.close();
	});

	galleryViewer.addEventListener("keydown", (event) => {
		if (event.key === "Escape") {
			galleryViewer.close();
		}
	});

	galleryViewer.addEventListener("click", (event) => {
		if (event.target === galleryViewer) {
			galleryViewer.close();
		}
	});

	galleryViewer.addEventListener("close", () => {
		galleryViewerImage.removeAttribute("src");
		galleryViewerImage.alt = "";
		galleryViewerCaption.textContent = "";
	});
}

const bookingForm = document.querySelector("#booking-form");

if (bookingForm) {
	const bookingState = {
		serviceIndex: null,
		specialistIndex: null,
		date: "",
		time: "",
		name: "",
		phone: "",
	};
	const bookingPanels = [...bookingForm.querySelectorAll("[data-booking-panel]")];
	const bookingServices = [...document.querySelectorAll(".service-card")].map((card, index) => {
		const details = [...card.querySelectorAll(".service-card__details div")];

		return {
			index,
			name: card.querySelector(".service-card__title")?.textContent.trim() ?? "",
			duration: details[0]?.querySelector("dd")?.textContent.trim() ?? "",
			price: details[1]?.querySelector("dd")?.textContent.trim() ?? "",
		};
	});
	const bookingSpecialists = [...document.querySelectorAll(".specialist-card")].map((card, index) => ({
		index,
		name: card.querySelector(".specialist-card__name")?.textContent.trim() ?? "",
		role: card.querySelector(".specialist-card__role")?.textContent.trim() ?? "",
		specialty: card.querySelector(".specialist-card__specialty")?.textContent.trim() ?? "",
	}));
	const bookingTimes = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];
	const bookingDate = bookingForm.querySelector("#booking-date");
	const bookingName = bookingForm.querySelector("#booking-name");
	const bookingPhone = bookingForm.querySelector("#booking-phone");
	const bookingNext = bookingForm.querySelector("[data-booking-next]");
	const bookingBack = bookingForm.querySelector("[data-booking-back]");
	const bookingError = bookingForm.querySelector("[data-booking-error]");
	const bookingComplete = document.querySelector("[data-booking-complete]");
	const bookingProgressLabel = bookingForm.querySelector("[data-booking-progress-label]");
	const bookingProgressTitle = bookingForm.querySelector("[data-booking-progress-title]");
	const bookingProgressValue = bookingForm.querySelector("[data-booking-progress-value]");
	const bookingStepTitles = [
		"Выбор услуги",
		"Выбор специалиста",
		"Выбор даты",
		"Выбор времени",
		"Контактные данные",
		"Проверка данных",
	];
	let currentBookingStep = 1;

	function createBookingOption({ title, detail, index, selectedIndex, onSelect, className = "" }) {
		const option = document.createElement("button");
		const optionTitle = document.createElement("span");
		const optionDetail = document.createElement("span");

		option.type = "button";
		option.className = `booking__option ${className}`.trim();
		option.setAttribute("aria-pressed", String(index === selectedIndex));
		optionTitle.className = "booking__option-title";
		optionTitle.textContent = title;
		optionDetail.className = "booking__option-detail";
		optionDetail.textContent = detail;
		option.append(optionTitle, optionDetail);
		option.addEventListener("click", () => onSelect(index));

		return option;
	}

	function renderServices() {
		const serviceList = bookingForm.querySelector("#booking-services");
		const options = bookingServices.map((service) => createBookingOption({
			title: service.name,
			detail: [service.duration, service.price].filter(Boolean).join(" · "),
			index: service.index,
			selectedIndex: bookingState.serviceIndex,
			onSelect: (index) => {
				bookingState.serviceIndex = index;
				renderServices();
				updateBookingNext();
			},
		}));

		serviceList.replaceChildren(...options);
	}

	function renderSpecialists() {
		const specialistList = bookingForm.querySelector("#booking-specialists");
		const options = bookingSpecialists.map((specialist) => createBookingOption({
			title: specialist.name,
			detail: [specialist.specialty, specialist.role].filter(Boolean).join(" · "),
			index: specialist.index,
			selectedIndex: bookingState.specialistIndex,
			onSelect: (index) => {
				bookingState.specialistIndex = index;
				renderSpecialists();
				updateBookingNext();
			},
		}));

		specialistList.replaceChildren(...options);
	}

	function renderTimes() {
		const timeList = bookingForm.querySelector("#booking-times");
		const options = bookingTimes.map((time) => {
			const option = document.createElement("button");

			option.type = "button";
			option.className = "booking__time";
			option.textContent = time;
			option.setAttribute("aria-pressed", String(bookingState.time === time));
			option.addEventListener("click", () => {
				bookingState.time = time;
				renderTimes();
				updateBookingNext();
			});

			return option;
		});

		timeList.replaceChildren(...options);
	}

	function updateBookingNext() {
		const requiredSelections = {
			1: bookingState.serviceIndex !== null,
			2: bookingState.specialistIndex !== null,
			3: Boolean(bookingState.date),
			4: Boolean(bookingState.time),
		};

		bookingNext.disabled = Object.hasOwn(requiredSelections, currentBookingStep)
			? !requiredSelections[currentBookingStep]
			: false;
	}

	function showBookingStep(step, focusHeading = true) {
		currentBookingStep = step;
		bookingPanels.forEach((panel) => {
			panel.hidden = Number(panel.dataset.bookingPanel) !== step;
		});
		bookingProgressLabel.textContent = `Шаг ${step} из ${bookingStepTitles.length}`;
		bookingProgressTitle.textContent = bookingStepTitles[step - 1];
		bookingProgressValue.style.width = `${(step / bookingStepTitles.length) * 100}%`;
		bookingBack.hidden = step === 1;
		bookingNext.textContent = step === bookingStepTitles.length
			? "Подтвердить демонстрационную запись"
			: "Продолжить";
		bookingError.hidden = true;
		updateBookingNext();

		const activePanel = bookingPanels.find((panel) => Number(panel.dataset.bookingPanel) === step);
		const heading = activePanel?.querySelector("h3");

		if (heading && focusHeading) {
			heading.tabIndex = -1;
			heading.focus({ preventScroll: true });
		}
	}

	function formatBookingDate(value) {
		const date = new Date(`${value}T12:00:00`);

		return Number.isNaN(date.getTime())
			? value
			: new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(date);
	}

	function getSelectedBookingDetails() {
		const service = bookingServices.find((item) => item.index === bookingState.serviceIndex);
		const specialist = bookingSpecialists.find((item) => item.index === bookingState.specialistIndex);

		return { service, specialist };
	}

	function updateBookingSummary() {
		const { service, specialist } = getSelectedBookingDetails();
		const summary = {
			service: service ? [service.name, service.duration, service.price].filter(Boolean).join(" · ") : "",
			specialist: specialist ? `${specialist.name} · ${specialist.role}` : "",
			datetime: bookingState.date ? `${formatBookingDate(bookingState.date)} · ${bookingState.time}` : "",
			name: bookingState.name,
			phone: bookingState.phone,
		};

		Object.entries(summary).forEach(([key, value]) => {
			const summaryValue = bookingForm.querySelector(`[data-booking-summary="${key}"]`);

			if (summaryValue) {
				summaryValue.textContent = value;
			}
		});

		return { service, specialist, summary };
	}

	function showBookingFieldError(input, message) {
		const error = document.querySelector(`#${input.id}-error`);

		input.setAttribute("aria-invalid", "true");
		error.textContent = message;
		error.hidden = false;
	}

	function clearBookingFieldError(input) {
		const error = document.querySelector(`#${input.id}-error`);

		input.removeAttribute("aria-invalid");
		error.textContent = "";
		error.hidden = true;
	}

	function validateBookingContact() {
		let isValid = true;
		const name = bookingName.value.trim();
		const phone = bookingPhone.value.trim();
		const digits = phone.replace(/\D/g, "");
		const isValidRussianPhone = /^[3-9]\d{9}$/.test(digits)
			|| /^[78][3-9]\d{9}$/.test(digits);

		clearBookingFieldError(bookingName);
		clearBookingFieldError(bookingPhone);
		bookingError.hidden = true;

		if (name.length < 2) {
			showBookingFieldError(bookingName, "Введите имя, минимум два символа.");
			isValid = false;
		}

		if (!isValidRussianPhone) {
			showBookingFieldError(bookingPhone, "Введите российский номер: 10 цифр или 11 цифр с кодом 7/8.");
			isValid = false;
		}

		if (!isValid) {
			bookingError.textContent = "Проверьте обязательные поля и исправьте отмеченные данные.";
			bookingError.hidden = false;
			(!name || name.length < 2 ? bookingName : bookingPhone).focus();
			return false;
		}

		bookingState.name = name;
		bookingState.phone = phone;
		return true;
	}

	function finishDemoBooking() {
		const { service, specialist, summary } = updateBookingSummary();

		if (!service || !specialist || !bookingState.date || !bookingState.time || !bookingState.name || !bookingState.phone) {
			showBookingStep(!service ? 1 : !specialist ? 2 : !bookingState.date ? 3 : !bookingState.time ? 4 : 5);
			return;
		}

		document.querySelector("[data-booking-complete-name]").textContent = bookingState.name;
		document.querySelector('[data-booking-complete="service"]').textContent = summary.service;
		document.querySelector('[data-booking-complete="specialist"]').textContent = summary.specialist;
		document.querySelector('[data-booking-complete="datetime"]').textContent = summary.datetime;
		bookingForm.hidden = true;
		bookingComplete.hidden = false;
		bookingComplete.querySelector("[data-booking-restart]").focus();
	}

	function resetBooking() {
		bookingState.serviceIndex = null;
		bookingState.specialistIndex = null;
		bookingState.date = "";
		bookingState.time = "";
		bookingState.name = "";
		bookingState.phone = "";
		bookingForm.reset();
		bookingForm.hidden = false;
		bookingComplete.hidden = true;
		bookingError.hidden = true;
		[bookingName, bookingPhone].forEach(clearBookingFieldError);
		renderServices();
		renderSpecialists();
		renderTimes();
		showBookingStep(1);
	}

	function localDateValue(date) {
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, "0");
		const day = String(date.getDate()).padStart(2, "0");

		return `${year}-${month}-${day}`;
	}

	const firstAvailableDate = new Date();
	firstAvailableDate.setDate(firstAvailableDate.getDate() + 1);
	const lastAvailableDate = new Date(firstAvailableDate);
	lastAvailableDate.setDate(lastAvailableDate.getDate() + 89);
	bookingDate.min = localDateValue(firstAvailableDate);
	bookingDate.max = localDateValue(lastAvailableDate);

	bookingDate.addEventListener("change", () => {
		if (bookingState.date !== bookingDate.value) {
			bookingState.date = bookingDate.value;
			bookingState.time = "";
			renderTimes();
		}

		updateBookingNext();
	});

	[bookingName, bookingPhone].forEach((input) => {
		input.addEventListener("input", () => {
			clearBookingFieldError(input);
			bookingError.hidden = true;
			bookingState[input.name] = input.value;
		});
	});

	bookingForm.addEventListener("submit", (event) => {
		event.preventDefault();
	});

	bookingBack.addEventListener("click", () => {
		if (currentBookingStep > 1) {
			showBookingStep(currentBookingStep - 1);
		}
	});

	bookingNext.addEventListener("click", () => {
		if (currentBookingStep === 5 && !validateBookingContact()) {
			return;
		}

		if (currentBookingStep === bookingStepTitles.length) {
			finishDemoBooking();
			return;
		}

		if (currentBookingStep === 5) {
			updateBookingSummary();
		}

		showBookingStep(currentBookingStep + 1);
	});

	bookingForm.querySelector("[data-booking-reset]").addEventListener("click", resetBooking);
	bookingComplete.querySelector("[data-booking-restart]").addEventListener("click", resetBooking);

	renderServices();
	renderSpecialists();
	renderTimes();
	showBookingStep(1, false);
}
