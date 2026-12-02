// Main JavaScript entry point - exports component classes and utilities

// Import component classes
export { TextBlock } from '../../dxp/component-service/core/text-block/main.js';

// Shared utilities
export const ComponentRegistry = {
  components: new Map(),

  register(name, ComponentClass) {
    this.components.set(name, ComponentClass);
  },

  get(name) {
    return this.components.get(name);
  },

  instantiate(element, name) {
    const ComponentClass = this.get(name);
    if (!ComponentClass) {
      console.warn(`Component ${name} not found in registry`);
      return null;
    }
    return new ComponentClass(element);
  }
};

// Log initialization
console.log('Matrix CMS Component Library loaded');
