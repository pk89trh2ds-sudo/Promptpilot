import '@testing-library/jest-dom/vitest'

Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true })

if (!('clipboard' in navigator)) {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: () => Promise.resolve() },
    configurable: true,
  })
}
