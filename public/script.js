class HanumanChalisaBook {
  constructor() {
    this.currentPage = 0
    this.totalPages = 23 // Updated total pages count
    this.zoomLevel = 100
    this.isAnimating = false

    this.init()
  }

  init() {
    this.bindEvents()
    this.updateDisplay()
    this.setupTouchGestures()
    this.preloadPages()
  }

  bindEvents() {
    // Navigation buttons
    document.getElementById("prevBtn").addEventListener("click", () => this.previousPage())
    document.getElementById("nextBtn").addEventListener("click", () => this.nextPage())

    // Keyboard navigation
    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") this.previousPage()
      if (e.key === "ArrowRight") this.nextPage()
      if (e.key === "Home") this.goToPage(0)
      if (e.key === "End") this.goToPage(this.totalPages)
    })

    // Table of contents
    document.getElementById("tocToggle").addEventListener("click", () => this.toggleTOC())
    document.querySelectorAll(".toc-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        const pageNum = Number.parseInt(e.target.dataset.page)
        this.goToPage(pageNum)
        this.toggleTOC()
      })
    })

    // Zoom controls
    document.getElementById("zoomIn").addEventListener("click", () => this.zoomIn())
    document.getElementById("zoomOut").addEventListener("click", () => this.zoomOut())

    // Close TOC when clicking outside
    document.addEventListener("click", (e) => {
      const tocContainer = document.querySelector(".toc-container")
      if (!tocContainer.contains(e.target)) {
        document.getElementById("toc").classList.remove("active")
      }
    })

    // Page click navigation
    document.querySelectorAll(".page").forEach((page, index) => {
      page.addEventListener("click", (e) => {
        if (this.isAnimating) return

        const rect = page.getBoundingClientRect()
        const clickX = e.clientX - rect.left
        const pageWidth = rect.width

        // Click on right side to go next, left side to go previous
        if (clickX > pageWidth * 0.7) {
          this.nextPage()
        } else if (clickX < pageWidth * 0.3) {
          this.previousPage()
        }
      })
    })
  }

  setupTouchGestures() {
    let startX = 0
    let startY = 0
    let endX = 0
    let endY = 0

    const book = document.getElementById("book")

    book.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX
        startY = e.touches[0].clientY
      },
      { passive: true },
    )

    book.addEventListener(
      "touchmove",
      (e) => {
        e.preventDefault() // Prevent scrolling
      },
      { passive: false },
    )

    book.addEventListener(
      "touchend",
      (e) => {
        endX = e.changedTouches[0].clientX
        endY = e.changedTouches[0].clientY

        const deltaX = endX - startX
        const deltaY = endY - startY

        // Check if it's a horizontal swipe
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
          if (deltaX > 0) {
            this.previousPage() // Swipe right = previous page
          } else {
            this.nextPage() // Swipe left = next page
          }
        }
      },
      { passive: true },
    )
  }

  preloadPages() {
    // Add loading states and smooth transitions
    document.querySelectorAll(".page").forEach((page, index) => {
      page.style.transform = index === 0 ? "rotateY(0deg)" : "rotateY(-180deg)"
      page.style.zIndex = index === 0 ? 10 : 5
    })
  }

  nextPage() {
    if (this.isAnimating || this.currentPage >= this.totalPages) return

    this.isAnimating = true

    // Add intermediate animation state
    const currentPageEl = document.querySelector(`[data-page="${this.currentPage}"]`)
    if (currentPageEl) {
      currentPageEl.classList.add("turning-next")
    }

    setTimeout(() => {
      this.currentPage++
      this.animatePageTurn(true)

      setTimeout(() => {
        if (currentPageEl) {
          currentPageEl.classList.remove("turning-next")
        }
        this.updateDisplay()
        this.isAnimating = false
      }, 300)
    }, 150)
  }

  previousPage() {
    if (this.isAnimating || this.currentPage <= 0) return

    this.isAnimating = true

    const nextPageEl = document.querySelector(`[data-page="${this.currentPage}"]`)
    if (nextPageEl) {
      nextPageEl.classList.add("turning-prev")
    }

    setTimeout(() => {
      this.currentPage--
      this.animatePageTurn(false)

      setTimeout(() => {
        if (nextPageEl) {
          nextPageEl.classList.remove("turning-prev")
        }
        this.updateDisplay()
        this.isAnimating = false
      }, 300)
    }, 150)
  }

  goToPage(pageNum) {
    if (this.isAnimating || pageNum < 0 || pageNum > this.totalPages || pageNum === this.currentPage) return

    this.isAnimating = true
    const isForward = pageNum > this.currentPage
    this.currentPage = pageNum

    // Quick transition for jumping to distant pages
    document.querySelectorAll(".page").forEach((page, index) => {
      page.style.transition = "transform 0.4s ease"
      if (index <= this.currentPage) {
        page.style.transform = "rotateY(-180deg)"
        page.style.zIndex = 5
      } else {
        page.style.transform = "rotateY(0deg)"
        page.style.zIndex = index === this.currentPage + 1 ? 10 : 8
      }
    })

    setTimeout(() => {
      this.updateDisplay()
      this.isAnimating = false
      // Reset transition speed
      document.querySelectorAll(".page").forEach((page) => {
        page.style.transition = "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)" // Updated easing
      })
    }, 400)
  }

  animatePageTurn(isNext) {
    const pages = document.querySelectorAll(".page")

    if (isNext) {
      // Turn current page
      const currentPageEl = pages[this.currentPage - 1]
      if (currentPageEl) {
        currentPageEl.style.transform = "rotateY(-180deg)"
        currentPageEl.style.zIndex = 5
      }

      // Show next page
      const nextPageEl = pages[this.currentPage]
      if (nextPageEl) {
        nextPageEl.style.transform = "rotateY(0deg)"
        nextPageEl.style.zIndex = 10
      }
    } else {
      // Turn back previous page
      const prevPageEl = pages[this.currentPage]
      if (prevPageEl) {
        prevPageEl.style.transform = "rotateY(0deg)"
        prevPageEl.style.zIndex = 10
      }

      // Hide current page
      const currentPageEl = pages[this.currentPage + 1]
      if (currentPageEl) {
        currentPageEl.style.transform = "rotateY(-180deg)"
        currentPageEl.style.zIndex = 5
      }
    }
  }

  updateDisplay() {
    // Update page indicator
    document.getElementById("currentPage").textContent = this.currentPage + 1
    document.getElementById("totalPages").textContent = this.totalPages + 1

    // Update navigation buttons
    document.getElementById("prevBtn").disabled = this.currentPage === 0
    document.getElementById("nextBtn").disabled = this.currentPage === this.totalPages

    // Update TOC active item
    document.querySelectorAll(".toc-item").forEach((item, index) => {
      item.classList.toggle("active", index === this.currentPage)
    })

    // Add page turn sound effect (optional)
    this.playPageTurnSound()
  }

  toggleTOC() {
    const toc = document.getElementById("toc")
    toc.classList.toggle("active")
  }

  zoomIn() {
    if (this.zoomLevel < 150) {
      this.zoomLevel += 10
      this.applyZoom()
    }
  }

  zoomOut() {
    if (this.zoomLevel > 70) {
      this.zoomLevel -= 10
      this.applyZoom()
    }
  }

  applyZoom() {
    const book = document.getElementById("book")
    book.style.transform = `scale(${this.zoomLevel / 100})`
    document.getElementById("zoomLevel").textContent = `${this.zoomLevel}%`

    // Adjust container to prevent overflow
    const container = document.querySelector(".book-container")
    container.style.transform = `scale(${Math.min(1, 100 / this.zoomLevel)})`
  }

  playPageTurnSound() {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(180, audioContext.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(80, audioContext.currentTime + 0.15)

      gainNode.gain.setValueAtTime(0.08, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.005, audioContext.currentTime + 0.15)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.15)
    } catch (e) {
      // Fallback: no sound if Web Audio API is not supported
    }
  }

  // Auto-save reading progress
  saveProgress() {
    localStorage.setItem(
      "hanumanChalisaProgress",
      JSON.stringify({
        currentPage: this.currentPage,
        zoomLevel: this.zoomLevel,
        timestamp: Date.now(),
      }),
    )
  }

  loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem("hanumanChalisaProgress"))
      if (saved && Date.now() - saved.timestamp < 7 * 24 * 60 * 60 * 1000) {
        // 7 days
        this.currentPage = saved.currentPage || 0
        this.zoomLevel = saved.zoomLevel || 100
        this.applyZoom()
        this.goToPage(this.currentPage)
      }
    } catch (e) {
      // Ignore errors in loading progress
    }
  }
}

// Initialize the book when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  const book = new HanumanChalisaBook()

  // Load saved progress
  book.loadProgress()

  // Save progress periodically
  setInterval(() => book.saveProgress(), 30000) // Every 30 seconds

  // Save progress on page unload
  window.addEventListener("beforeunload", () => book.saveProgress())

  // Add loading animation
  document.body.style.opacity = "0"
  setTimeout(() => {
    document.body.style.transition = "opacity 0.5s ease"
    document.body.style.opacity = "1"
  }, 100)
})

// Service Worker for offline functionality (optional)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => console.log("SW registered"))
      .catch((error) => console.log("SW registration failed"))
  })
}
