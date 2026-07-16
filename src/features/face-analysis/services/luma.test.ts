import { describe, expect, it, vi } from "vitest";
import { sampleLuma } from "./luma";

function createMockVideo(): HTMLVideoElement {
  return {
    videoWidth: 640,
    videoHeight: 480,
  } as HTMLVideoElement;
}

function makePixels(r: number, g: number, b: number, count: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(count * 4);
  for (let i = 0; i < count; i++) {
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = 255;
  }
  return data;
}

describe("sampleLuma", () => {
  it("returns 0 when canvas context is unavailable", () => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = (() => null) as any;
    const result = sampleLuma(createMockVideo());
    expect(result).toBe(0);
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  it("returns luma value for a normal frame", () => {
    const mockCtx = {
      drawImage: vi.fn(),
      getImageData: vi.fn().mockReturnValue({
        data: makePixels(255, 128, 64, 64),
      }),
    };
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = (() => mockCtx) as any;

    const result = sampleLuma(createMockVideo());
    // (0.2126*255 + 0.7152*128 + 0.0722*64) = 54.213 + 91.5456 + 4.6208 = 150.3794
    expect(result).toBeCloseTo(150.38, 1);

    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  it("returns 0 for all-black pixels", () => {
    const mockCtx = {
      drawImage: vi.fn(),
      getImageData: vi.fn().mockReturnValue({
        data: makePixels(0, 0, 0, 64),
      }),
    };
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = (() => mockCtx) as any;

    const result = sampleLuma(createMockVideo());
    expect(result).toBe(0);

    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  it("returns 255 for all-white pixels", () => {
    const mockCtx = {
      drawImage: vi.fn(),
      getImageData: vi.fn().mockReturnValue({
        data: makePixels(255, 255, 255, 64),
      }),
    };
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = (() => mockCtx) as any;

    const result = sampleLuma(createMockVideo());
    expect(result).toBeCloseTo(255, 0);

    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });
});
