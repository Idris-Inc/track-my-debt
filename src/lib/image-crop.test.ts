import { describe, expect, it } from 'vitest';
import { centerCrop, recommendedPhotoRatio, photoFrameRatios } from './image-crop';

describe('upload recommendations', () => {
  it('preserves both leader portraits without cropping', () => {
    expect(recommendedPhotoRatio('leader', 'image')).toBe('none');
    expect(recommendedPhotoRatio('leader', 'image2')).toBe('none');
  });
  it('matches wide directory frames', () => {
    expect(recommendedPhotoRatio('department', 'image')).toBe('10:7');
  });
  it('matches live video frames', () => {
    expect(recommendedPhotoRatio('live', 'image')).toBe('16:9');
  });
  it('never crops payment instructions or logos', () => {
    expect(recommendedPhotoRatio('homepage', 'bankDetailsImage')).toBe('none');
    expect(recommendedPhotoRatio('homepage', 'givingAccount_123_image')).toBe('none');
    expect(recommendedPhotoRatio('settings', 'logo')).toBe('none');
  });
});

describe('frame-specific upload dimensions', () => {
  it('uses the same 16:10 photo in compact and expanded promotions', () => {
    expect(recommendedPhotoRatio('promotion', 'image')).toBe('16:10');
  });
  it('distinguishes an about banner from its value cards', () => {
    expect(recommendedPhotoRatio('about', 'image')).toBe('16:9');
    expect(recommendedPhotoRatio('about', 'value1Image')).toBe('10:7');
  });
  it('includes each shared news photo frame', () => {
    expect(photoFrameRatios('story', 'image')).toEqual(['10:7', '16:9', '8:5', '3:2', '1:1']);
  });
  it('includes office and directory frames', () => {
    expect(photoFrameRatios('governance', 'image')).toEqual(['none']);
    expect(photoFrameRatios('department', 'image')).toEqual(['10:7', '16:9', '4:3']);
  });
  it('preserves logos regardless of manual crop choice', () => {
    expect(recommendedPhotoRatio('brand', 'logoImage')).toBe('none');
  });
});

describe('centerCrop', () => {
  it('returns the full frame when ratio is none', () => {
    expect(centerCrop(800, 1200, 'none')).toEqual({ sx: 0, sy: 0, sw: 800, sh: 1200 });
  });

  it('trims the sides of a wide photo for a portrait card', () => {
    const crop = centerCrop(1600, 900, '3:4');
    expect(crop.sh).toBe(900);
    expect(crop.sw).toBe(675);
    expect(crop.sy).toBe(0);
    expect(crop.sx).toBe(Math.round((1600 - 675) / 2));
  });

  it('trims top and bottom of a tall photo for a wide card', () => {
    const crop = centerCrop(800, 1200, '10:7');
    expect(crop.sw).toBe(800);
    expect(crop.sh).toBe(560);
    expect(crop.sx).toBe(0);
    expect(crop.sy).toBe(320);
  });

  it('keeps the whole photo when it already matches the ratio', () => {
    expect(centerCrop(1000, 700, '10:7')).toEqual({ sx: 0, sy: 0, sw: 1000, sh: 700 });
  });
});
