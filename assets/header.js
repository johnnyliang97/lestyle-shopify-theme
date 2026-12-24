class MHeader extends HTMLElement {
  constructor() {
    super();
    this.selectors = {
      headers: ["header"],
      logos: [".m-logo"],
      topbar: ".m-topbar",
      headerWrapper: ".m-header__wrapper",
      topbarClose: ".m-topbar__close",
    };
    this.domNodes = queryDomNodes(this.selectors, this);
    this.innerWidth = window.innerWidth;
    this.headerOffsetTop = this.domNodes.headerWrapper.offsetTop;
    this.scrollAnchor = 0;
    this.stickyHeader = this.dataset.sticky;

    this.classes = {
      scrollUp: "scroll-up",
      scrollDown: "scroll-down",
      stuck: "stuck",
      always: "header-sticky-always",
      headerScrollUp: "header-scroll-up",
      headerScrollDown: "header-scroll-down",
    };
    this.init();
  }

  init() {
    this.transparentHeader =
      this.domNodes && this.domNodes.headers[0] && this.domNodes.headers[0].dataset.transparent === "true";
    this.initAddon();
    this.siteNav = new SiteNav(this);
    window.__sfHeader = this;
  }

  connectedCallback() {
    this.measureHeader();
    window.addEventListener("resize", this.measureHeader);
    window.addEventListener("scroll", this.handleSticky, { passive: true });
  }

  disconnectedCallback() {
    window.removeEventListener("resize", this.measureHeader);
    window.removeEventListener("scroll", this.handleSticky);
  }

  initAddon() {
    this.megamenu = new Megamenu(this);
    if (Shopify.designMode) {
      MinimogTheme = MinimogTheme || {};
      MinimogTheme && MinimogTheme.Wishlist && MinimogTheme.Wishlist.updateWishlistCount();
    }
  }

  measureHeader = () => {
    this.innerWidth = window.innerWidth;
    this.headerHeight = this.domNodes.headerWrapper.offsetHeight;
    let extraSpace = 20;
    const sectionGroups = document.querySelectorAll(".shopify-section-group-header-group");
    sectionGroups.forEach((section) => {
      if (!section.classList.contains("m-section-header") && !section.classList.contains("m-section-scaling-logo")) {
        extraSpace += section.offsetHeight;
      }
    });
    const topBar = document.querySelector(".m-topbar");
    if (topBar) extraSpace += topBar.offsetHeight;

    this.extraSpace = extraSpace;
    this.handleSticky();
  };

  handleSticky = () => {
    const y = Math.max(0, window.scrollY);
    const threshold = 10;
    let state = this.scrollState;

    if (y <= this.extraSpace) {
      state = "top";
      this.scrollAnchor = y;
    } else if (state === "down") {
      this.scrollAnchor = Math.max(this.scrollAnchor, y);
      if (this.scrollAnchor - y >= threshold) state = "up";
    } else {
      this.scrollAnchor = Math.min(this.scrollAnchor, y);
      if (y > this.headerHeight + this.extraSpace && y - this.scrollAnchor >= threshold) {
        state = "down";
      } else if (!state || state === "top") {
        state = "stuck";
      }
    }

    if (state === this.scrollState) return;
    this.scrollState = state;
    this.scrollAnchor = y;
    const sticky = state !== "top";
    this.classList.toggle(this.classes.stuck, sticky && this.stickyHeader === "on_scroll_up");
    this.classList.toggle(this.classes.always, sticky && this.stickyHeader === "always");
    this.classList.toggle(this.classes.scrollDown, state === "down");
    this.classList.toggle(this.classes.scrollUp, state === "up");
    document.body.classList.toggle(this.classes.headerScrollDown, state === "down");
    document.body.classList.toggle(this.classes.headerScrollUp, state === "up");
  };
}
customElements.define("m-header", MHeader);
