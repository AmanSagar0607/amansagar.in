// jest.setup.js
import '@testing-library/jest-dom';

if (typeof window !== 'undefined') {
  window.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia ??= (media) => ({
    media,
    matches: media === '(prefers-reduced-motion: reduce)',
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  });
  window.SVGGeometryElement ??= class extends window.SVGElement {};
  window.Element.prototype.animate ??= () => ({
    finished: Promise.resolve(),
    cancel() {},
  });
}

if (typeof CSS !== "undefined" && !CSS.supports) CSS.supports = () => false;

if (typeof Element !== "undefined" && !Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => [];
}
