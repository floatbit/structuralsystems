import { openModal, closeModal } from './modal';
export default class Explore {

  constructor() {
    this.expandedCategories = new Set();
    this.setupExplore();
  }

  setupExplore() {
    const checkboxes = document.querySelectorAll('.panel-explore input[type="checkbox"]');
    const panelExplore = document.querySelector('.panel-explore');
    const closeButton = panelExplore.querySelector('button.close');
    const submitButton = panelExplore.querySelector('input[type="submit"]');
    const openExploreElements = document.querySelectorAll('[data-open-explore]');

    checkboxes.forEach(checkbox => {
      checkbox.addEventListener('change', () => {
        this.updateCategorySelection(checkbox);
        this.filterProjects();
      });
    });

    closeButton.addEventListener('click', () => {
      closeModal(panelExplore);
    });

    submitButton.addEventListener('click', (event) => {
      event.preventDefault(); // Prevent the default form submission
      closeModal(panelExplore);
      this.filterProjects();
    });

    openExploreElements.forEach(element => {
      element.addEventListener('click', () => {
        openModal(panelExplore);
      });
    });

    // Initial filter on page load
    this.filterProjects();

    const clearFiltersButton = document.querySelector('.panel-explore .clear-filters');
    if (clearFiltersButton) {
      clearFiltersButton.addEventListener('click', (event) => {
        event.preventDefault();
        const checkboxes = document.querySelectorAll('.panel-explore input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
          checkbox.checked = false;
        });
        this.expandedCategories.clear();
        this.filterProjects();
      });
    }
  }

  updateCategorySelection(checkbox) {
    const root = checkbox.dataset.categoryRoot;
    if (!root) return;
    const categories = document.querySelectorAll('.panel-explore input[data-category-root]');
    if (checkbox.dataset.categoryAncestors) {
      this.expandedCategories.add(root);
      if (checkbox.checked) {
        const ancestors = checkbox.dataset.categoryAncestors.split(',');
        categories.forEach(other => {
          if (ancestors.includes(other.value) || other.dataset.categoryAncestors?.split(',').includes(checkbox.value)) other.checked = false;
        });
      } else {
        const hasSelectedChild = Array.from(categories).some(other => other.dataset.categoryRoot === root && other.dataset.categoryAncestors && other.checked);
        if (!hasSelectedChild) {
          const parent = Array.from(categories).find(other => other.value === root && !other.dataset.categoryAncestors);
          if (parent) parent.checked = true;
        }
      }
    } else {
      categories.forEach(other => {
        if (other !== checkbox && other.dataset.categoryRoot === root) other.checked = false;
      });
      if (checkbox.checked) this.expandedCategories.add(root);
      else this.expandedCategories.delete(root);
    }
  }

  updateSubcategoryGroups() {
    const groups = document.querySelectorAll('.explore-subcategory-group');
    let visibleCount = 0;
    groups.forEach(group => {
      group.hidden = !this.expandedCategories.has(group.dataset.subcategoryParent);
      if (!group.hidden) visibleCount++;
    });
    const section = document.querySelector('.explore-subcategories');
    if (section) section.hidden = visibleCount === 0;
  }

  filterProjects() {
    const selectedCategories = Array.from(document.querySelectorAll('.panel-explore input[name^="category"]:checked')).map(cb => cb.value);
    const selectedYears = Array.from(document.querySelectorAll('.panel-explore input[name^="year"]:checked')).map(cb => cb.value);
    const selectedMaterials = Array.from(document.querySelectorAll('.panel-explore input[name^="material"]:checked')).map(cb => cb.value);
    const selectedConstructions = Array.from(document.querySelectorAll('.panel-explore input[name^="construction"]:checked')).map(cb => cb.value);
    this.updateSubcategoryGroups();
    const categoryInputs = Array.from(document.querySelectorAll('.panel-explore input[data-category-root]'));
    const selectedParents = categoryInputs.filter(input => input.checked && !input.dataset.categoryAncestors);
    const selectedChildren = categoryInputs.filter(input => input.checked && input.dataset.categoryAncestors);
    categoryInputs.filter(input => !input.dataset.categoryAncestors).forEach(parent => {
      const hasSelectedChildren = selectedChildren.some(child => child.dataset.categoryRoot === parent.value);
      parent.closest('.checkbox').classList.toggle('has-selected-subcategories', hasSelectedChildren);
    });
    const matchingCategoryIds = new Set(selectedCategories);
    // A parent includes its descendants; a selected child never includes its ancestors.
    categoryInputs.forEach(input => {
      if (input.dataset.categoryAncestors?.split(',').some(id => selectedCategories.includes(id))) matchingCategoryIds.add(input.value);
    });

    const categoryCount = categoryInputs.filter(input => !input.dataset.categoryAncestors).length;
    const yearCount = document.querySelectorAll('.panel-explore input[name^="year"]').length;
    document.querySelector('.category-selection-count').textContent = `${selectedParents.length} of ${categoryCount}`;
    const childCount = document.querySelectorAll('.explore-subcategory-group:not([hidden]) input').length;
    document.querySelector('.subcategory-selection-count').textContent = `${selectedChildren.length} of ${childCount}`;
    document.querySelector('.year-selection-count').textContent = `${selectedYears.length} of ${yearCount}`;
    document.querySelector('.explore-selection-summary').textContent = `${selectedParents.length} categories · ${selectedChildren.length} subcategories · ${selectedYears.length} years selected`;

    const mapProjects = document.querySelectorAll('.map [data-content-type="project"]:not(.big-box)');
    const mobileProjects = document.querySelectorAll('.mobile-projects [data-content-type="project"]');
    const totalProjectsElement = document.querySelector('.total-projects');
    const totalProjectsCounter = document.querySelector('.total-projects-counter');

    let matchCount = 0;

    if (selectedCategories.length === 0 && selectedYears.length === 0 && selectedMaterials.length === 0 && selectedConstructions.length === 0) {
      mapProjects.forEach(project => {
        project.classList.remove('explore-match');
      });
      mobileProjects.forEach(project => {
        project.classList.remove('hidden');
      });
      totalProjectsElement.classList.add('hidden');
      totalProjectsCounter.textContent = matchCount;
      return;
    }

    // toggle mobile projects
    mobileProjects.forEach(project => {
      const projectCategories = project.getAttribute('data-project-categories').split(',');
      const projectYears = project.getAttribute('data-project-years').split(',');
      const projectMaterials = project.getAttribute('data-project-materials').split(',');
      const projectConstructions = project.getAttribute('data-project-constructions').split(',');

      const categoryMatch = selectedCategories.length === 0 || projectCategories.some(cat => matchingCategoryIds.has(cat));
      const yearMatch = selectedYears.length === 0 || selectedYears.some(year => projectYears.includes(year));
      const materialMatch = selectedMaterials.length === 0 || selectedMaterials.some(material => projectMaterials.includes(material));
      const constructionMatch = selectedConstructions.length === 0 || selectedConstructions.some(construction => projectConstructions.includes(construction));

      project.classList.add('hidden');

      if (categoryMatch && yearMatch && materialMatch && constructionMatch) {
        project.classList.remove('hidden');
      }
    });

    // toggle map projects
    mapProjects.forEach(project => {
      const projectCategories = project.getAttribute('data-project-categories').split(',');
      const projectYears = project.getAttribute('data-project-years').split(',');
      const projectMaterials = project.getAttribute('data-project-materials').split(',');
      const projectConstructions = project.getAttribute('data-project-constructions').split(',');
      
      const categoryMatch = selectedCategories.length === 0 || projectCategories.some(cat => matchingCategoryIds.has(cat));
      const yearMatch = selectedYears.length === 0 || selectedYears.some(year => projectYears.includes(year));
      const materialMatch = selectedMaterials.length === 0 || selectedMaterials.some(material => projectMaterials.includes(material));
      const constructionMatch = selectedConstructions.length === 0 || selectedConstructions.some(construction => projectConstructions.includes(construction));

      if (categoryMatch && yearMatch && materialMatch && constructionMatch) {
        project.classList.add('explore-match');
        matchCount++;
      } else {
        project.classList.remove('explore-match');
      }
    });

    totalProjectsCounter.textContent = matchCount;

    if (matchCount > 0) {
      totalProjectsElement.classList.remove('hidden');
    } else {
      totalProjectsElement.classList.add('hidden');
    }
  }
}
