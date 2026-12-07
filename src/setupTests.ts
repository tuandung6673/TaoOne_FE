// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// jsdom không đọc được CSS "@layer" của PrimeReact; chỉ lọc đúng thông báo này.
const originalError = console.error;
console.error = (...args: unknown[]) => {
    if (String(args[0]).includes("Could not parse CSS stylesheet")) return;
    originalError(...args);
};

// jsdom không có ResizeObserver (react-medium-image-zoom cần).
class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
}
Object.assign(window, { ResizeObserver: ResizeObserverStub });
