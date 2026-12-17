// Start page quotes: types a random quote, holds it, fades it out, types the
// next. Every quote is already in the HTML (templates/quotes.html), stacked in
// one grid cell so the tallest reserves the height; this script only decides
// which one is visible and how much of it has been typed.
;(function () {
    var rotator = document.getElementById("js-quote-rotator")
    if (!rotator) return
    var figures = Array.prototype.slice.call(rotator.querySelectorAll(".quote"))
    if (figures.length === 0) return

    var START_PAUSE_MS = 800
    var FADE_MS = 700 // the .quote opacity transition in main.css
    var HOLD_BASE_MS = 2200
    var HOLD_PER_CHARACTER_MS = 50
    var HOLD_MAX_MS = 12000

    rotator.classList.add("is-enhanced")

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        figures[Math.floor(Math.random() * figures.length)].classList.add("is-current")
        return
    }

    function createElement(tag, className, text) {
        var node = document.createElement(tag)
        node.className = className
        node.textContent = text || ""
        return node
    }

    // Screen readers get the whole quote at once from a visually hidden copy;
    // the letter-by-letter copy is hidden from them. The untyped rest stays in
    // the layout, invisible, so words never jump to the next line mid-typing.
    var slides = figures.map(function (figure) {
        var paragraph = figure.querySelector(".quote-text")
        var text = paragraph.textContent.trim()
        var typed = createElement("span", "quote-typed")
        var rest = createElement("span", "quote-rest", text)
        var visual = createElement("span", "quote-visual")
        visual.setAttribute("aria-hidden", "true")
        visual.appendChild(typed)
        visual.appendChild(rest)
        paragraph.textContent = ""
        paragraph.appendChild(createElement("span", "visually-hidden", text))
        paragraph.appendChild(visual)
        return { figure: figure, typed: typed, rest: rest, characters: Array.from(text) }
    })

    var current = null

    function wait(milliseconds, step) {
        setTimeout(step, milliseconds)
    }

    function reveal(count) {
        current.typed.textContent = current.characters.slice(0, count).join("")
        current.rest.textContent = current.characters.slice(count).join("")
    }

    function pickSlide() {
        var others = slides.filter(function (slide) { return slide !== current })
        return others.length ? others[Math.floor(Math.random() * others.length)] : current
    }

    // A slightly uneven hand: jitter on every key, a breath after punctuation.
    function keystrokeDelay(character) {
        var delay = 32 + Math.random() * 48
        if (/[.!?…]/.test(character)) delay += 380
        else if (/[,;:–—]/.test(character)) delay += 210
        else if (Math.random() < 0.04) delay += 140
        return delay
    }

    function holdTime() {
        return Math.min(HOLD_BASE_MS + HOLD_PER_CHARACTER_MS * current.characters.length, HOLD_MAX_MS)
    }

    function startSlide(slide) {
        if (current) current.figure.classList.remove("is-current", "is-complete", "is-leaving")
        current = slide
        reveal(0)
        current.figure.classList.add("is-current")
        wait(START_PAUSE_MS, function () {
            current.figure.classList.add("is-typing")
            typeUpTo(1)
        })
    }

    function typeUpTo(count) {
        reveal(count)
        if (count === current.characters.length) return holdSlide()
        wait(keystrokeDelay(current.characters[count - 1]), function () { typeUpTo(count + 1) })
    }

    function holdSlide() {
        current.figure.classList.remove("is-typing")
        current.figure.classList.add("is-complete")
        wait(holdTime(), leaveSlide)
    }

    function leaveSlide() {
        current.figure.classList.add("is-leaving")
        wait(FADE_MS, function () { startSlide(pickSlide()) })
    }

    rotator.classList.add("is-animated")
    startSlide(pickSlide())
})()
