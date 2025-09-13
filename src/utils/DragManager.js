export class DragManager {
  constructor(element, handle) {
    this.element = element;
    this.handle = handle || element;
    this.isDragging = false;
    this.currentX = 0;
    this.currentY = 0;
    this.initialX = 0;
    this.initialY = 0;
    this.xOffset = 0;
    this.yOffset = 0;

    this.dragStart = this.dragStart.bind(this);
    this.drag = this.drag.bind(this);
    this.dragEnd = this.dragEnd.bind(this);

    this.init();
  }

  init() {
    // Touch events
    this.handle.addEventListener('touchstart', this.dragStart, { passive: false });
    document.addEventListener('touchmove', this.drag, { passive: false });
    document.addEventListener('touchend', this.dragEnd);

    // Mouse events
    this.handle.addEventListener('mousedown', this.dragStart);
    document.addEventListener('mousemove', this.drag);
    document.addEventListener('mouseup', this.dragEnd);

    // Prevent text selection while dragging
    this.handle.style.userSelect = 'none';
    this.handle.style.webkitUserSelect = 'none';
  }

  dragStart(e) {
    if (e.type === 'touchstart') {
      this.initialX = e.touches[0].clientX - this.xOffset;
      this.initialY = e.touches[0].clientY - this.yOffset;
    } else {
      this.initialX = e.clientX - this.xOffset;
      this.initialY = e.clientY - this.yOffset;
    }

    if (e.target === this.handle || this.handle.contains(e.target)) {
      this.isDragging = true;
      this.element.style.transition = 'none';
      this.element.classList.add('dragging');
    }
  }

  drag(e) {
    if (this.isDragging) {
      e.preventDefault();

      if (e.type === 'touchmove') {
        this.currentX = e.touches[0].clientX - this.initialX;
        this.currentY = e.touches[0].clientY - this.initialY;
      } else {
        this.currentX = e.clientX - this.initialX;
        this.currentY = e.clientY - this.initialY;
      }

      this.xOffset = this.currentX;
      this.yOffset = this.currentY;

      // Keep element within viewport
      const rect = this.element.getBoundingClientRect();
      const maxX = window.innerWidth - rect.width;
      const maxY = window.innerHeight - rect.height;

      this.xOffset = Math.max(0, Math.min(this.xOffset, maxX));
      this.yOffset = Math.max(0, Math.min(this.yOffset, maxY));

      this.setTranslate(this.xOffset, this.yOffset);
    }
  }

  dragEnd(e) {
    if (this.isDragging) {
      this.initialX = this.currentX;
      this.initialY = this.currentY;

      this.isDragging = false;
      this.element.style.transition = '';
      this.element.classList.remove('dragging');

      // Snap to edges if close
      this.snapToEdges();
    }
  }

  setTranslate(xPos, yPos) {
    this.element.style.transform = `translate(${xPos}px, ${yPos}px)`;
  }

  snapToEdges() {
    const rect = this.element.getBoundingClientRect();
    const threshold = 50;
    let snapped = false;
    let newX = this.xOffset;
    let newY = this.yOffset;

    // Snap to left or right
    if (rect.left < threshold) {
      newX = 0;
      snapped = true;
    } else if (window.innerWidth - rect.right < threshold) {
      newX = window.innerWidth - rect.width;
      snapped = true;
    }

    // Snap to top or bottom
    if (rect.top < threshold) {
      newY = 0;
      snapped = true;
    } else if (window.innerHeight - rect.bottom < threshold) {
      newY = window.innerHeight - rect.height;
      snapped = true;
    }

    if (snapped) {
      this.element.style.transition = 'transform 0.3s ease';
      this.xOffset = newX;
      this.yOffset = newY;
      this.setTranslate(newX, newY);
      setTimeout(() => {
        this.element.style.transition = '';
      }, 300);
    }
  }

  reset() {
    this.xOffset = 0;
    this.yOffset = 0;
    this.currentX = 0;
    this.currentY = 0;
    this.initialX = 0;
    this.initialY = 0;
    this.setTranslate(0, 0);
  }

  destroy() {
    // Touch events
    this.handle.removeEventListener('touchstart', this.dragStart);
    document.removeEventListener('touchmove', this.drag);
    document.removeEventListener('touchend', this.dragEnd);

    // Mouse events
    this.handle.removeEventListener('mousedown', this.dragStart);
    document.removeEventListener('mousemove', this.drag);
    document.removeEventListener('mouseup', this.dragEnd);

    this.reset();
  }
}