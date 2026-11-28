// The practice carousel. A horizontal, swipe-driven disclosure that mirrors the
// app's onboarding: four steps (window, practice, record, reminder) with one
// shared graphic that morphs continuously as the pages scroll. The morph math
// follows the app's SolarGraphic — a lone sun forms the descending arc, the
// light goes, and the red sunset mark slides down into a journal note, then up
// into a lock-screen reminder with the day's times.

const deck = document.querySelector("[data-deck]");
if (deck) {
	const viewport = deck.querySelector("[data-deck-viewport]");
	const dots = [...deck.querySelectorAll("[data-deck-dot]")];
	const prev = deck.querySelector("[data-deck-prev]");
	const next = deck.querySelector("[data-deck-next]");

	const svg = deck.querySelector(".solar");
	const el = {
		baseline: svg.querySelector(".solar__baseline"),
		arc: svg.querySelector(".solar__arc"),
		glow: svg.querySelector(".solar__glow"),
		dot1: svg.querySelector(".solar__dot--1"),
		dot2: svg.querySelector(".solar__dot--2"),
		sun: svg.querySelector(".solar__sun"),
		mark: svg.querySelector("[data-solar-mark]"),
		card: svg.querySelector("[data-solar-card]"),
		lines: [...svg.querySelectorAll(".solar__line")],
		lock: svg.querySelector("[data-solar-lock]"),
		reminder: svg.querySelector("[data-solar-reminder]"),
	};

	const STEPS = 4;
	const HERO = { x: 176, y: 150 };

	// Where the morphing mark lives at each stage, and the scale of its 28×28 box.
	const ARC = { x: 288, y: 196, sx: 1, sy: 1 };
	const RULE = { x: 104, y: 172, sx: 40 / 28, sy: 8 / 28 };
	const DOT = { x: 129, y: 146, sx: 8 / 28, sy: 8 / 28 };

	// The daylight dots: where they settle, and how visible they are.
	const DOT1 = { x: 46, y: 80, o: 0.4 };
	const DOT2 = { x: 104, y: 112, o: 0.72 };

	// The card morphs from the note to the smaller, brand-red lock card.
	const NOTE_CARD = { x: 66, y: 150, w: 228, h: 86, rx: 16 };
	const LOCK_CARD = { x: 99, y: 176, w: 162, h: 52, rx: 14 };
	const WASH = [243, 238, 231];
	const BRAND = [237, 33, 37];

	const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
	const lerp = (a, b, t) => a + (b - a) * t;

	function moveMark(cx, cy, sx, sy) {
		// The mark's box is centred on its own origin, so translate then scale.
		el.mark.style.transform = `translate(${cx}px, ${cy}px) scale(${sx}, ${sy})`;
	}

	function render(progress) {
		// progress 0..1 across the whole deck → three equal morph segments.
		const seg = progress * (STEPS - 1);
		const solar = clamp(seg); // window → practice: the arc forms
		const after = clamp(seg - 1); // practice → record: the light goes, the note
		const prompt = clamp(seg - 2); // record → reminder: the lock screen

		const night = clamp(after / 0.7);
		const day = 1 - night;
		const note = clamp((after - 0.15) / 0.85);
		const lines = note * (1 - clamp(prompt / 0.45));
		const lock = clamp((prompt - 0.4) / 0.6);

		// Daylight: the arc draws in with solar, everything fades as night falls.
		el.baseline.style.opacity = day;
		el.arc.style.strokeDashoffset = 1 - solar;
		el.arc.style.opacity = solar * day;
		el.glow.style.opacity = 0.16 * day;
		el.sun.style.opacity = day;

		for (const [dot, spec] of [[el.dot1, DOT1], [el.dot2, DOT2]]) {
			const back = 1 - solar; // slide back toward the hero sun as solar → 0
			const tx = (HERO.x - spec.x) * back;
			const ty = (HERO.y - spec.y) * back;
			dot.style.transform = `translate(${tx}px, ${ty}px) scale(${0.4 + 0.6 * solar})`;
			dot.style.opacity = spec.o * solar * day;
		}

		// The mark: hero → arc (solar), arc → rule (after), rule → dot (prompt).
		if (prompt > 0) {
			moveMark(
				lerp(RULE.x, DOT.x, prompt),
				lerp(RULE.y, DOT.y, prompt),
				lerp(RULE.sx, DOT.sx, prompt),
				lerp(RULE.sy, DOT.sy, prompt),
			);
			el.mark.style.opacity = 1;
		} else if (after > 0) {
			moveMark(
				lerp(ARC.x, RULE.x, after),
				lerp(ARC.y, RULE.y, after),
				lerp(ARC.sx, RULE.sx, after),
				lerp(ARC.sy, RULE.sy, after),
			);
			el.mark.style.opacity = 1;
		} else {
			moveMark(lerp(HERO.x, ARC.x, solar), lerp(HERO.y, ARC.y, solar), 0.5 + 0.5 * solar, 0.5 + 0.5 * solar);
			el.mark.style.opacity = solar;
		}

		// The card: note → lock geometry, wash → brand fill.
		el.card.setAttribute("x", lerp(NOTE_CARD.x, LOCK_CARD.x, prompt).toFixed(2));
		el.card.setAttribute("y", lerp(NOTE_CARD.y, LOCK_CARD.y, prompt).toFixed(2));
		el.card.setAttribute("width", lerp(NOTE_CARD.w, LOCK_CARD.w, prompt).toFixed(2));
		el.card.setAttribute("height", lerp(NOTE_CARD.h, LOCK_CARD.h, prompt).toFixed(2));
		el.card.setAttribute("rx", lerp(NOTE_CARD.rx, LOCK_CARD.rx, prompt).toFixed(2));
		const r = Math.round(lerp(WASH[0], BRAND[0], prompt));
		const g = Math.round(lerp(WASH[1], BRAND[1], prompt));
		const b = Math.round(lerp(WASH[2], BRAND[2], prompt));
		el.card.style.fill = `rgb(${r}, ${g}, ${b})`;
		el.card.style.fillOpacity = lerp(0.1, 1, prompt);
		el.card.style.opacity = prompt > 0 ? 1 : note;

		for (const line of el.lines) line.style.opacity = lines;
		el.lock.style.opacity = lock;
		el.reminder.style.opacity = lock;
	}

	function update() {
		const max = viewport.scrollWidth - viewport.clientWidth;
		const progress = max > 0 ? viewport.scrollLeft / max : 0;
		render(progress);
		const active = Math.round(progress * (STEPS - 1));
		dots.forEach((d, i) => d.setAttribute("aria-current", i === active ? "true" : "false"));
		prev.disabled = active === 0;
		next.disabled = active === STEPS - 1;
	}

	let ticking = false;
	function onScroll() {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(() => {
			ticking = false;
			update();
		});
	}

	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	function goTo(index) {
		const page = clamp(index, 0, STEPS - 1);
		viewport.scrollTo({
			left: page * viewport.clientWidth,
			behavior: reduced.matches ? "auto" : "smooth",
		});
	}

	function currentIndex() {
		const w = viewport.clientWidth || 1;
		return Math.round(viewport.scrollLeft / w);
	}

	viewport.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", update);
	prev.addEventListener("click", () => goTo(currentIndex() - 1));
	next.addEventListener("click", () => goTo(currentIndex() + 1));
	dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));
	viewport.addEventListener("keydown", (event) => {
		if (event.key === "ArrowRight") {
			event.preventDefault();
			goTo(currentIndex() + 1);
		} else if (event.key === "ArrowLeft") {
			event.preventDefault();
			goTo(currentIndex() - 1);
		}
	});

	update();
}
