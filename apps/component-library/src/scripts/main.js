// Main JavaScript entry point - exports component classes and utilities

// Every component in dxp/component-service, generated at build time
import { components } from '../generated/components.js';

export * from '../generated/components.js';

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

// Auto-register components
for (const [name, ComponentClass] of Object.entries(components)) {
  ComponentRegistry.register(name, ComponentClass);
}

// Log initialization
console.log('Matrix CMS Component Library loaded');
