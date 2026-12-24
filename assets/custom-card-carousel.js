if (!customElements.get("m-custom-card-carousel")) {
  class MCustomCardCarousel extends HTMLElement {
    constructor() {
      super();
    }

    connectedCallback() {
      this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.initSlider();
      this.motion.addEventListener?.('change', this.updateMotion);
    }

    disconnectedCallback() {
      this.motion.removeEventListener?.('change', this.updateMotion);
      this.swiper?.destroy();
    }

    updateMotion = () => {
      if (!this.swiper) return;
      this.swiper.params.speed = this.motion.matches ? 0 : 300;
      if (this.dataset.autoplay === "true" && this.swiper.autoplay) {
        this.swiper.params.autoplay.enabled = !this.motion.matches;
        if (this.motion.matches) this.swiper.autoplay.stop();
        else this.swiper.autoplay.start();
      }
    };

    initSlider() {
      const slideContainer = this.querySelector(".swiper-container");
      if (!slideContainer) return;

      const items = parseInt(this.dataset.items) || 4;
      const autoplay = this.dataset.autoplay === "true";
      const autoplaySpeed = (Number(this.dataset.autoplaySpeed) || 5) * 1000;
      const showPagination = this.dataset.showPagination === "true";
      const showNavigation = this.dataset.showNavigation === "true";

      if (typeof MinimogLibs !== 'undefined' && MinimogLibs.Swiper) {
        this.swiper = new MinimogLibs.Swiper(slideContainer, {
          slidesPerView: 1.2,
          spaceBetween: 16,
          centeredSlides: true,
          centeredSlidesBounds: true,
          speed: this.motion.matches ? 0 : 300,
          autoplay: autoplay ? { enabled: !this.motion.matches, delay: autoplaySpeed } : false,
          navigation: showNavigation ? {
            nextEl: this.querySelector(".swiper-button-next"),
            prevEl: this.querySelector(".swiper-button-prev"),
          } : false,
          pagination: showPagination ? {
            el: this.querySelector(".swiper-pagination"),
            clickable: true,
          } : false,
          breakpoints: {
            640: {
              slidesPerView: 2.2,
              spaceBetween: 20,
              centeredSlides: false,
              centeredSlidesBounds: false,
            },
            768: {
              slidesPerView: 3,
              spaceBetween: 24,
              centeredSlides: false,
              centeredSlidesBounds: false,
            },
            1024: {
              slidesPerView: items + 0.2,
              spaceBetween: 30,
              centeredSlides: false,
              centeredSlidesBounds: false,
            },
          },
          on: {
            init: () => this.updateArrowPosition(),
            resize: () => this.updateArrowPosition()
          }
        });
      } else {
          console.warn('MinimogLibs.Swiper not found. Make sure vendor scripts are loaded.');
      }
    }
    
    updateArrowPosition() {
      const imageWrapper = this.querySelector('.m-custom-card-carousel__image-wrapper');
      const prevArrow = this.querySelector('.swiper-button-prev');
      const nextArrow = this.querySelector('.swiper-button-next');
      
      if (imageWrapper && prevArrow && nextArrow) {
        const imageHeight = imageWrapper.offsetHeight;
        if (imageHeight > 0) {
            prevArrow.style.top = `${imageHeight / 2}px`;
            nextArrow.style.top = `${imageHeight / 2}px`;
        }
      }
    }
  }

  customElements.define("m-custom-card-carousel", MCustomCardCarousel);
}
