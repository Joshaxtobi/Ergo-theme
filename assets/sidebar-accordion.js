/**
 * Sidebar Accordion Component
 * Handles collapsible category navigation with multiple categories open simultaneously
 */

class SidebarAccordion {
  constructor() {
    this.sidebar = document.getElementById('collectionSidebar');
    if (!this.sidebar) return;

    this.categoryGroups = this.sidebar.querySelectorAll('.collection-group');
    this.storageKey = 'ergo-sidebar-state';
    
    this.init();
  }

  init() {
    // Add toggle buttons to parent categories
    this.categoryGroups.forEach((group, index) => {
      const parent = group.querySelector('.collection-nav-item.parent');
      const children = group.querySelector('.collection-children');
      
      if (!parent || !children) return;

      // Add data attribute for identification
      group.setAttribute('data-category-index', index);

      // Create toggle button
      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'category-toggle';
      toggleBtn.setAttribute('aria-label', 'Toggle subcategories');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.innerHTML = `
        <svg class="toggle-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      `;

      // Insert toggle button before the label
      const label = parent.querySelector('.collection-nav-label');
      if (label) {
        label.parentNode.insertBefore(toggleBtn, label);
      }

      // Add click event to toggle button
      toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggleCategory(group, toggleBtn);
      });

      // Keyboard accessibility
      toggleBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleCategory(group, toggleBtn);
        }
      });
    });

    // Restore saved state
    this.restoreState();

    // Auto-expand active category
    this.expandActiveCategory();
  }

  toggleCategory(group, toggleBtn) {
    const children = group.querySelector('.collection-children');
    const isOpen = children.classList.contains('is-open');

    if (isOpen) {
      this.closeCategory(group, toggleBtn);
    } else {
      this.openCategory(group, toggleBtn);
    }

    // Save state
    this.saveState();
  }

  openCategory(group, toggleBtn) {
    const children = group.querySelector('.collection-children');
    
    children.classList.add('is-open');
    toggleBtn.classList.add('is-open');
    toggleBtn.setAttribute('aria-expanded', 'true');

    // Calculate height for smooth animation
    const childrenHeight = children.scrollHeight;
    children.style.maxHeight = childrenHeight + 'px';
  }

  closeCategory(group, toggleBtn) {
    const children = group.querySelector('.collection-children');
    
    children.classList.remove('is-open');
    toggleBtn.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    children.style.maxHeight = '0';
  }

  expandActiveCategory() {
    // Find the category group that contains an active link
    this.categoryGroups.forEach((group) => {
      const activeChild = group.querySelector('.collection-nav-item.child.active');
      if (activeChild) {
        const toggleBtn = group.querySelector('.category-toggle');
        if (toggleBtn && !toggleBtn.classList.contains('is-open')) {
          this.openCategory(group, toggleBtn);
        }

        // Scroll to active category
        setTimeout(() => {
          activeChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 300);
      }
    });
  }

  saveState() {
    const state = {};
    this.categoryGroups.forEach((group) => {
      const index = group.getAttribute('data-category-index');
      const children = group.querySelector('.collection-children');
      state[index] = children.classList.contains('is-open');
    });

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(state));
    } catch (e) {
      // LocalStorage not available or quota exceeded
      console.warn('Could not save sidebar state:', e);
    }
  }

  restoreState() {
    try {
      const savedState = localStorage.getItem(this.storageKey);
      if (!savedState) return;

      const state = JSON.parse(savedState);
      this.categoryGroups.forEach((group) => {
        const index = group.getAttribute('data-category-index');
        const toggleBtn = group.querySelector('.category-toggle');
        
        if (state[index] && toggleBtn) {
          this.openCategory(group, toggleBtn);
        }
      });
    } catch (e) {
      // Invalid JSON or localStorage not available
      console.warn('Could not restore sidebar state:', e);
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new SidebarAccordion();
  });
} else {
  new SidebarAccordion();
}
